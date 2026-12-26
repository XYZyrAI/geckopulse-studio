import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import {
  COINSTATS_AFFILIATE_URL,
  createAttributionTracker,
  isBotUserAgent,
  sanitizePath,
  sanitizeSymbol,
  sanitizeToken,
} from "../../src/server/attribution.js";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: "",
    writeHead(code, headers) {
      this.statusCode = code;
      this.headers = headers || {};
    },
    end(chunk) {
      this.body = chunk ? String(chunk) : "";
    },
  };
}

function mockPostReq(bodyStr, ua = BROWSER_UA) {
  const req = new EventEmitter();
  req.method = "POST";
  req.headers = { "user-agent": ua, "content-type": "application/json" };
  req.destroy = () => {};
  process.nextTick(() => {
    req.emit("data", Buffer.from(bodyStr, "utf8"));
    req.emit("end");
  });
  return req;
}

test("isBotUserAgent catches empty, preview, CLI, and crawler UAs while allowing browsers", () => {
  const bots = [
    "",
    "   ",
    "Discordbot/2.0 (+https://discordapp.com)",
    "TelegramBot (like TwitterBot)",
    "Twitterbot/1.0",
    "Slackbot-LinkExpanding 1.0",
    "WhatsApp/2.23",
    "facebookexternalhit/1.1",
    "LinkedInBot/1.0",
    "Googlebot/2.1",
    "Mozilla/5.0 (compatible; AEOAuditor/1.0)",
    "curl/8.7.1",
    "Wget/1.21",
    "python-requests/2.32",
    "node-fetch/3.3",
    "undici",
    "HeadlessChrome/130.0",
    "Chrome-Lighthouse",
    "LinkPreview",
  ];
  for (const ua of bots) {
    assert.equal(isBotUserAgent(ua), true, `Expected bot UA to be filtered: ${ua}`);
  }
  assert.equal(isBotUserAgent(BROWSER_UA), false);
});

test("sanitizers drop invalid tokens, oversized symbols, and Base58 wallet segments", () => {
  assert.equal(sanitizeToken("X_Launch-2026.1"), "x_launch-2026.1");
  assert.equal(sanitizeToken("bad<script>"), "");
  assert.equal(sanitizeSymbol("jup"), "JUP");
  assert.equal(sanitizeSymbol("JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN"), "");
  assert.equal(sanitizePath("/embed/chart"), "/embed/chart");
  assert.equal(sanitizePath("/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN"), "/");
  assert.equal(sanitizePath("https://evil.test"), "/");
});

test("affiliate redirect enforces src allowlist, bot separation, verbatim 302 Location, and zero PII logs", () => {
  const logs = [];
  const tracker = createAttributionTracker({
    logger: (line) => logs.push(JSON.parse(line)),
    now: () => "2026-12-26T16:00:00.000Z",
  });

  // Invalid src -> 400
  const badRes = mockRes();
  tracker.handleAffiliateRedirect(
    { method: "GET", headers: { "user-agent": BROWSER_UA } },
    badRes,
    new URL("http://127.0.0.1/go/coinstats?src=evil")
  );
  assert.equal(badRes.statusCode, 400);
  assert.equal(JSON.parse(badRes.body).error, "invalid_src");

  // Human GET -> 302 counted: true
  const humanRes = mockRes();
  tracker.handleAffiliateRedirect(
    { method: "GET", headers: { "user-agent": BROWSER_UA } },
    humanRes,
    new URL("http://127.0.0.1/go/coinstats?src=geckopulse-footer&ch=x_post&utm_campaign=launch")
  );
  assert.equal(humanRes.statusCode, 302);
  assert.equal(humanRes.headers.Location, COINSTATS_AFFILIATE_URL);
  assert.equal(humanRes.headers["Cache-Control"], "no-store, private");
  assert.equal(humanRes.headers["X-Robots-Tag"], "noindex, nofollow");
  assert.equal(humanRes.headers["Referrer-Policy"], "no-referrer-when-downgrade");

  // Bot GET -> 302 same destination, counted: false
  const botRes = mockRes();
  tracker.handleAffiliateRedirect(
    { method: "GET", headers: { "user-agent": "Discordbot/2.0" } },
    botRes,
    new URL("http://127.0.0.1/go/coinstats?src=geckopulse-tab3")
  );
  assert.equal(botRes.statusCode, 302);
  assert.equal(botRes.headers.Location, COINSTATS_AFFILIATE_URL);

  // HEAD -> 302 counted: false
  const headRes = mockRes();
  tracker.handleAffiliateRedirect(
    { method: "HEAD", headers: { "user-agent": BROWSER_UA } },
    headRes,
    new URL("http://127.0.0.1/go/coinstats?src=geckopulse-readme")
  );
  assert.equal(headRes.statusCode, 302);
  assert.equal(headRes.body, "");

  assert.equal(logs.length, 3);
  assert.equal(logs[0].counted, true);
  assert.equal(logs[0].isBot, false);
  assert.equal(logs[0].channel, "x_post");
  assert.equal(logs[0].campaign, "launch");
  assert.equal(logs[1].counted, false);
  assert.equal(logs[1].isBot, true);
  assert.equal(logs[2].counted, false);

  const sumRes = mockRes();
  tracker.handleTelemetrySummary({ method: "GET" }, sumRes);
  const summary = JSON.parse(sumRes.body);
  assert.equal(summary.storage, "vercel-runtime-logs+ephemeral-instance-counters");
  assert.equal(summary.affiliateClicks.total, 3);
  assert.equal(summary.affiliateClicks.human, 1);
  assert.equal(summary.affiliateClicks.botFiltered, 1);
  assert.equal(summary.affiliateClicks.headIgnored, 1);
  assert.deepEqual(summary.affiliateClicks.bySrc, { "geckopulse-footer": 1 });
});

test("telemetry endpoint validates allowlist, size limit, strips PII, and filters bots", async () => {
  const logs = [];
  const tracker = createAttributionTracker({
    logger: (line) => logs.push(JSON.parse(line)),
    now: () => "2026-12-26T16:00:00.000Z",
    maxBuckets: 2,
  });

  // Valid human event with extra PII fields (must be dropped)
  const okRes = mockRes();
  await tracker.handleTelemetryEvent(
    mockPostReq(
      JSON.stringify({
        event: "swap_widget_open",
        slot: "quick_swap",
        symbol: "jup",
        utm_source: "twitter",
        wallet: "86eGFadh1MvmiGLSnGCHarEE7MxANL3ezcEHJgGPE5HW",
        txid: "5FakeTxSignature11111111111111111111111111",
        ip: "1.2.3.4",
      }),
      BROWSER_UA
    ),
    okRes
  );
  assert.equal(okRes.statusCode, 202);
  assert.deepEqual(JSON.parse(okRes.body), {
    ok: true,
    event: "swap_widget_open",
    isBot: false,
    counted: true,
  });
  assert.equal(logs[0].symbol, "JUP");
  assert.equal("wallet" in logs[0], false);
  assert.equal("txid" in logs[0], false);
  assert.equal("ip" in logs[0], false);

  // Bot event -> 202 counted: false
  const botRes = mockRes();
  await tracker.handleTelemetryEvent(
    mockPostReq(JSON.stringify({ event: "jup_fallback_click", slot: "portfolio" }), "TelegramBot/1.0"),
    botRes
  );
  assert.equal(botRes.statusCode, 202);
  assert.equal(JSON.parse(botRes.body).counted, false);

  // Invalid event -> 400
  const badEvtRes = mockRes();
  await tracker.handleTelemetryEvent(
    mockPostReq(JSON.stringify({ event: "evil_event" }), BROWSER_UA),
    badEvtRes
  );
  assert.equal(badEvtRes.statusCode, 400);
  assert.equal(JSON.parse(badEvtRes.body).error, "invalid_event");

  // Invalid JSON -> 400
  const badJsonRes = mockRes();
  await tracker.handleTelemetryEvent(mockPostReq("{not-json", BROWSER_UA), badJsonRes);
  assert.equal(badJsonRes.statusCode, 400);

  // Oversized payload > 4096 B -> 413
  const bigRes = mockRes();
  await tracker.handleTelemetryEvent(
    mockPostReq(JSON.stringify({ event: "swap_quote", pad: "x".repeat(4200) }), BROWSER_UA),
    bigRes
  );
  assert.equal(bigRes.statusCode, 413);

  // Bounded counters test (maxBuckets = 2)
  for (const evt of ["swap_quote", "swap_tx_built"]) {
    const r = mockRes();
    await tracker.handleTelemetryEvent(
      mockPostReq(JSON.stringify({ event: evt }), BROWSER_UA),
      r
    );
    assert.equal(r.statusCode, 202);
  }
  const sumRes = mockRes();
  tracker.handleTelemetrySummary({ method: "GET" }, sumRes);
  const summary = JSON.parse(sumRes.body);
  assert.equal(summary.events.human, 3);
  assert.equal(summary.events.botFiltered, 1);
  assert.equal(summary.events.byEvent._other, 1);
});
