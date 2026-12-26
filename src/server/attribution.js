/**
 * Privacy-safe Rule #16 attribution, bot-filtered /go/coinstats redirector,
 * and ephemeral telemetry collector for GeckoPulse Studio.
 *
 * Stores zero IP addresses, cookies, wallet pubkeys, or tx signatures.
 */

export const COINSTATS_AFFILIATE_URL =
  "https://coinstats.app/r/partner/?utm_source=CoinStatsAffiliate&utm_medium=aff&utm_campaign=inf&utm_id=CoinStatsAffiliate&fpr=xyzyrai-35ccf9";

export const ALLOWED_REDIRECT_SRCS = Object.freeze([
  "geckopulse-footer",
  "geckopulse-tab3",
  "geckopulse-readme",
]);

export const ALLOWED_TELEMETRY_EVENTS = Object.freeze([
  "swap_widget_open",
  "swap_quote",
  "swap_tx_built",
  "jup_fallback_click",
]);

export const MAX_TELEMETRY_BODY_BYTES = 4096;
export const MAX_COUNTER_BUCKETS = 128;

const ALLOWED_SRC_SET = new Set(ALLOWED_REDIRECT_SRCS);
const ALLOWED_EVENT_SET = new Set(ALLOWED_TELEMETRY_EVENTS);
const SAFE_TOKEN_RE = /^[a-z0-9._-]{1,64}$/i;
const SAFE_SLOT_RE = /^[a-z0-9._-]{1,32}$/i;
const SAFE_SYMBOL_RE = /^[a-z0-9._-]{1,16}$/i;
const SAFE_PATH_RE = /^\/[a-z0-9/_-]{0,63}$/i;

export const BOT_UA_RE =
  /(Discordbot|TelegramBot|Twitterbot|Slackbot|WhatsApp|facebookexternalhit|LinkedInBot|bot|crawler|spider|crawl|slurp|curl|wget|python-requests|node-fetch|undici|HeadlessChrome|Lighthouse|AEOAuditor|preview|fetch)/i;

export function isBotUserAgent(userAgent) {
  const ua = String(userAgent ?? "").trim();
  if (!ua) return true;
  return BOT_UA_RE.test(ua);
}

export function sanitizeToken(val) {
  const s = String(val ?? "").trim();
  return SAFE_TOKEN_RE.test(s) ? s.toLowerCase() : "";
}

export function sanitizeSlot(val) {
  const s = String(val ?? "").trim();
  return SAFE_SLOT_RE.test(s) ? s.toLowerCase() : "";
}

export function sanitizeSymbol(val) {
  const s = String(val ?? "").trim();
  return SAFE_SYMBOL_RE.test(s) ? s.toUpperCase() : "";
}

export function sanitizePath(val) {
  const s = String(val ?? "").trim();
  if (!SAFE_PATH_RE.test(s)) return "/";
  // Prevent accidentally recording 32-44 char Base58 addresses or signatures as path segments.
  if (s.split("/").some((seg) => seg.length >= 24)) return "/";
  return s;
}

function getHeader(req, name) {
  const headers = req?.headers;
  if (!headers) return "";
  const lower = name.toLowerCase();
  if (typeof headers[lower] === "string") return headers[lower];
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower && typeof v === "string") return v;
  }
  return "";
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders,
  });
  res.end(body);
}

function readLimitedBody(req, maxBytes = MAX_TELEMETRY_BODY_BYTES) {
  return new Promise((resolve) => {
    if (req && req.body !== undefined && req.body !== null) {
      const raw =
        typeof req.body === "string"
          ? req.body
          : Buffer.isBuffer(req.body)
            ? req.body.toString("utf8")
            : JSON.stringify(req.body);
      if (Buffer.byteLength(raw, "utf8") > maxBytes) {
        return resolve({ tooLarge: true, raw: "" });
      }
      return resolve({ tooLarge: false, raw });
    }

    if (!req || typeof req.on !== "function") {
      return resolve({ tooLarge: false, raw: "" });
    }

    const chunks = [];
    let total = 0;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on("data", (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), "utf8");
      total += buf.length;
      if (total > maxBytes) {
        finish({ tooLarge: true, raw: "" });
        if (typeof req.destroy === "function") req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on("end", () => {
      finish({ tooLarge: false, raw: Buffer.concat(chunks).toString("utf8") });
    });

    req.on("error", () => {
      finish({ tooLarge: false, raw: "", error: true });
    });
  });
}

function bumpCounter(map, key, maxBuckets) {
  if (!key) return;
  if (map.has(key)) {
    map.set(key, map.get(key) + 1);
    return;
  }
  if (map.size < maxBuckets) {
    map.set(key, 1);
    return;
  }
  map.set("_other", (map.get("_other") || 0) + 1);
}

export function createAttributionTracker({
  logger = (line) => console.info(line),
  now = () => new Date().toISOString(),
  maxBuckets = MAX_COUNTER_BUCKETS,
} = {}) {
  const startedAt = now();
  const affiliate = {
    total: 0,
    human: 0,
    botFiltered: 0,
    headIgnored: 0,
    bySrc: new Map(),
    byChannel: new Map(),
    byCampaign: new Map(),
  };
  const events = {
    total: 0,
    human: 0,
    botFiltered: 0,
    byEvent: new Map(),
    byUtmSource: new Map(),
    bySlot: new Map(),
  };

  function handleAffiliateRedirect(req, res, reqUrl) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "method_not_allowed" });
    }

    const src = String(reqUrl.searchParams.get("src") || "").trim();
    if (!ALLOWED_SRC_SET.has(src)) {
      return sendJson(res, 400, { error: "invalid_src" });
    }

    const channel =
      sanitizeToken(reqUrl.searchParams.get("ch") || reqUrl.searchParams.get("utm_source") || "") ||
      "direct";
    const campaign = sanitizeToken(reqUrl.searchParams.get("utm_campaign") || "");
    const isBot = isBotUserAgent(getHeader(req, "user-agent"));
    const counted = !isBot && req.method === "GET";

    affiliate.total += 1;
    if (req.method === "HEAD") {
      affiliate.headIgnored += 1;
    } else if (isBot) {
      affiliate.botFiltered += 1;
    } else {
      affiliate.human += 1;
      bumpCounter(affiliate.bySrc, src, maxBuckets);
      bumpCounter(affiliate.byChannel, channel, maxBuckets);
      if (campaign) bumpCounter(affiliate.byCampaign, campaign, maxBuckets);
    }

    logger(
      JSON.stringify({
        event: "affiliate_click",
        provider: "coinstats",
        app: "geckopulse-studio",
        src,
        channel,
        campaign: campaign || null,
        isBot,
        counted,
        ts: now(),
      })
    );

    res.writeHead(302, {
      Location: COINSTATS_AFFILIATE_URL,
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer-when-downgrade",
    });
    res.end();
  }

  async function handleTelemetryEvent(req, res) {
    if (req.method !== "POST") {
      return sendJson(res, 405, { error: "method_not_allowed" });
    }

    const { tooLarge, raw, error } = await readLimitedBody(req, MAX_TELEMETRY_BODY_BYTES);
    if (error) {
      return sendJson(res, 400, { error: "invalid_body" });
    }
    if (tooLarge) {
      return sendJson(res, 413, { error: "payload_too_large" });
    }

    let payload;
    try {
      payload = JSON.parse(raw || "{}");
    } catch {
      return sendJson(res, 400, { error: "invalid_json" });
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return sendJson(res, 400, { error: "invalid_json" });
    }

    const eventName = String(payload.event || "").trim();
    if (!ALLOWED_EVENT_SET.has(eventName)) {
      return sendJson(res, 400, { error: "invalid_event" });
    }

    const slot = sanitizeSlot(payload.slot);
    const utmSource = sanitizeToken(payload.utm_source);
    const utmMedium = sanitizeToken(payload.utm_medium);
    const utmCampaign = sanitizeToken(payload.utm_campaign);
    const path = sanitizePath(payload.path);
    const symbol = sanitizeSymbol(payload.symbol);

    const isBot = isBotUserAgent(getHeader(req, "user-agent"));
    const counted = !isBot;

    events.total += 1;
    if (isBot) {
      events.botFiltered += 1;
    } else {
      events.human += 1;
      bumpCounter(events.byEvent, eventName, maxBuckets);
      if (utmSource) bumpCounter(events.byUtmSource, utmSource, maxBuckets);
      if (slot) bumpCounter(events.bySlot, slot, maxBuckets);
    }

    logger(
      JSON.stringify({
        event: "telemetry_event",
        app: "geckopulse-studio",
        name: eventName,
        slot: slot || null,
        utm_source: utmSource || null,
        utm_medium: utmMedium || null,
        utm_campaign: utmCampaign || null,
        path,
        symbol: symbol || null,
        isBot,
        counted,
        ts: now(),
      })
    );

    return sendJson(res, 202, {
      ok: true,
      event: eventName,
      isBot,
      counted,
    });
  }

  function handleTelemetrySummary(req, res) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "method_not_allowed" });
    }
    const payload = {
      ok: true,
      app: "geckopulse-studio",
      storage: "vercel-runtime-logs+ephemeral-instance-counters",
      startedAt,
      affiliateClicks: {
        total: affiliate.total,
        human: affiliate.human,
        botFiltered: affiliate.botFiltered,
        headIgnored: affiliate.headIgnored,
        bySrc: Object.fromEntries(affiliate.bySrc),
        byChannel: Object.fromEntries(affiliate.byChannel),
        byCampaign: Object.fromEntries(affiliate.byCampaign),
      },
      events: {
        total: events.total,
        human: events.human,
        botFiltered: events.botFiltered,
        byEvent: Object.fromEntries(events.byEvent),
        byUtmSource: Object.fromEntries(events.byUtmSource),
        bySlot: Object.fromEntries(events.bySlot),
      },
    };
    const body = JSON.stringify(payload, null, 2);
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    });
    res.end(req.method === "HEAD" ? "" : body);
  }

  return {
    handleAffiliateRedirect,
    handleTelemetryEvent,
    handleTelemetrySummary,
  };
}
