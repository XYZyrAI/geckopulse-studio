import test from "node:test";
import assert from "node:assert/strict";
import { createAppHandler } from "../../src/server/app.js";
import {
  COINSTATS_AFFILIATE_URL,
  createAttributionTracker,
} from "../../src/server/attribution.js";
import { AI_BOT_ALLOWLIST, FAQ_ITEMS, SITE_CANONICAL_URL } from "../../src/web/aeoAssets.js";

const JUP_MINT = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN";
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function invoke(handler, { method = "GET", url = "/", headers = {}, body } = {}) {
  return new Promise((resolve) => {
    const req = { method, url, headers, body };
    const res = {
      statusCode: 200,
      headers: {},
      writeHead(code, hdrs) {
        this.statusCode = code;
        this.headers = hdrs || {};
      },
      end(chunk) {
        resolve({
          statusCode: this.statusCode,
          headers: this.headers,
          body: chunk ? String(chunk) : "",
        });
      },
    };
    handler(req, res);
  });
}

function makeDeps() {
  const samplePool = {
    id: "solana_PoolJup",
    attributes: {
      address: "PoolJup",
      name: "JUP / USDC",
      base_token_price_usd: "1.14",
      fdv_usd: "1140000000",
      reserve_in_usd: "15000000",
      volume_usd: { h24: "11000000" },
      price_change_percentage: { h24: "5.2" },
      transactions: { h24: { buys: 1500, sells: 1380 } },
      pool_created_at: "2026-02-01T00:00:00Z",
    },
    relationships: {
      base_token: { data: { id: `solana_${JUP_MINT}` } },
      dex: { data: { id: "raydium" } },
    },
  };
  return {
    coingecko: {
      mode: "pro",
      getSolanaTrendingPools: async () => ({ data: [samplePool] }),
      getSolanaNewPools: async () => ({ data: [] }),
      getSolanaEcosystemMarkets: async () => [],
      getSolanaToken: async () => ({ data: { attributes: { symbol: "JUP", name: "Jupiter" } } }),
      getSolanaTokenPools: async () => ({ data: [samplePool] }),
      getPoolOhlcv: async () => ({
        data: { attributes: { ohlcv_list: [[1797084000, 1.1, 1.16, 1.08, 1.14, 52000]] } },
      }),
    },
    solanaRpc: {
      inspectTokenOnchain: async (mint) => ({
        mintAddress: mint,
        totalSupplyUi: 1_000_000_000,
        decimals: 6,
        top10ConcentrationPct: 41.2,
        topHolders: [],
        mintAuthorityRevoked: true,
        freezeAuthorityRevoked: true,
      }),
    },
    referralChecker: {
      getStatus: async () => ({
        checkedAt: "2026-12-26T16:00:00Z",
        rpcError: null,
        router: { configuredBps: 15, ready: true },
        plugin: { configuredBps: 50, netIntegratorBps: 40, ready: true, referralActive: true },
      }),
    },
    attribution: createAttributionTracker({ logger: () => {} }),
  };
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function assertInlineScriptsCompile(html, label) {
  const jsRe =
    /<script(?![^>]*type=["']application\/ld\+json["'])(?![^>]*type=["']application\/json["'])(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
  let count = 0;
  let match;
  while ((match = jsRe.exec(html)) !== null) {
    const code = match[1].trim();
    if (!code) continue;
    count += 1;
    assert.doesNotThrow(() => new Function(code), `${label} inline script #${count} syntax error`);
  }
  assert.ok(count >= 1, `${label} should include at least 1 inline script`);
}

function assertNoSecretsOrPii(text, label, { allowEnvVarName = false } = {}) {
  assert.equal(/proton\.me/i.test(text), false, `${label} leaked Proton email`);
  assert.equal(/\+?1?[-.\s]?702[-.\s]?\d{3}/.test(text), false, `${label} leaked phone number`);
  if (!allowEnvVarName) {
    assert.equal(text.includes("COINGECKO_PRO_API_KEY"), false, `${label} leaked env var name`);
  }
  assert.equal(/CG-[A-Za-z0-9]{10,}/.test(text), false, `${label} leaked CG key`);
  assert.equal(text.includes("x-cg-pro-api-key"), false, `${label} leaked header name`);
}

test("AEO discovery routes return correct content types, 12-bot rules, and zero stale v6 claims", async () => {
  const handler = createAppHandler(makeDeps());

  const robots = await invoke(handler, { url: "/robots.txt" });
  assert.equal(robots.statusCode, 200);
  assert.match(robots.headers["Content-Type"], /text\/plain/i);
  for (const bot of AI_BOT_ALLOWLIST) {
    assert.ok(robots.body.includes(`User-agent: ${bot}`), `Missing bot ${bot}`);
  }
  assert.ok(robots.body.includes("Disallow: /go/"));
  assert.ok(robots.body.includes("Disallow: /api/telemetry/"));
  assert.ok(robots.body.includes("Sitemap: https://geckopulse-studio.vercel.app/sitemap.xml"));
  assert.ok(robots.body.includes("# llms.txt: https://geckopulse-studio.vercel.app/llms.txt"));
  assert.ok(robots.body.includes("# llms-full.txt: https://geckopulse-studio.vercel.app/llms-full.txt"));

  const llms = await invoke(handler, { url: "/llms.txt" });
  assert.equal(llms.statusCode, 200);
  assert.match(llms.headers["Content-Type"], /text\/markdown/i);
  assert.ok(llms.body.length >= 400);
  assert.equal(/jupiter\s+v6/i.test(llms.body), false);
  assertNoSecretsOrPii(llms.body, "/llms.txt");

  const llmsFull = await invoke(handler, { url: "/llms-full.txt" });
  assert.equal(llmsFull.statusCode, 200);
  assert.match(llmsFull.headers["Content-Type"], /text\/markdown/i);
  assert.ok(llmsFull.body.length >= 900);
  assert.equal(/jupiter\s+v6/i.test(llmsFull.body), false);
  assert.ok(llmsFull.body.includes("15 bps"));
  assert.ok(llmsFull.body.includes("50 bps"));
  assertNoSecretsOrPii(llmsFull.body, "/llms-full.txt", { allowEnvVarName: true });

  const sitemap = await invoke(handler, { url: "/sitemap.xml" });
  assert.equal(sitemap.statusCode, 200);
  assert.match(sitemap.headers["Content-Type"], /application\/xml/i);
  assert.ok(sitemap.body.includes(`<loc>${SITE_CANONICAL_URL}</loc>`));
  assert.equal(sitemap.body.includes("/go/"), false);
  assert.equal(sitemap.body.includes("/embed/chart"), false);
});

test("bare /embed/chart returns 200 affiliate-free usage docs, valid embed & brief exports stay clean", async () => {
  const handler = createAppHandler(makeDeps());

  const bareHtml = await invoke(handler, {
    url: "/embed/chart",
    headers: { accept: "text/html" },
  });
  assert.equal(bareHtml.statusCode, 200);
  assert.match(bareHtml.headers["Content-Type"], /text\/html/i);
  assert.ok(bareHtml.body.includes("iframe"));
  assert.ok(bareHtml.body.includes("mint"));
  assert.ok(bareHtml.body.includes('data-theme="dark"'));
  assert.equal(bareHtml.body.includes("prefers-color-scheme: light"), false);
  assert.ok(bareHtml.body.includes("themeToggleBtn"));
  assert.equal(/coinstats/i.test(bareHtml.body), false);
  assert.equal(bareHtml.body.includes("/go/"), false);
  assert.equal(bareHtml.body.includes("fpr="), false);
  assertInlineScriptsCompile(bareHtml.body, "bare /embed/chart");

  const bareJson = await invoke(handler, {
    url: "/embed/chart",
    headers: { accept: "application/json" },
  });
  assert.equal(bareJson.statusCode, 200);
  const parsed = JSON.parse(bareJson.body);
  assert.equal(parsed.affiliateFree, true);
  assert.equal(/coinstats/i.test(bareJson.body), false);
  assert.equal(bareJson.body.includes("/go/"), false);

  const malformed = await invoke(handler, { url: "/embed/chart?mint=not-a-mint" });
  assert.equal(malformed.statusCode, 400);

  const validEmbed = await invoke(handler, { url: `/embed/chart?mint=${JUP_MINT}` });
  assert.equal(validEmbed.statusCode, 200);
  assert.ok(validEmbed.body.includes("<svg"));
  assert.equal(/coinstats/i.test(validEmbed.body), false);
  assert.equal(validEmbed.body.includes("/go/"), false);
  assert.equal(validEmbed.body.includes("fpr="), false);

  const brief = await invoke(handler, { url: `/api/token-brief?mint=${JUP_MINT}` });
  assert.equal(brief.statusCode, 200);
  const briefJson = JSON.parse(brief.body);
  const exportsText = briefJson.brief.markdownArticle + "\n" + briefJson.brief.socialThread.join("\n");
  assert.equal(/coinstats/i.test(exportsText), false);
  assert.equal(exportsText.includes("/go/"), false);
  assert.equal(exportsText.includes("fpr="), false);
});

test("home HTML passes AEO schema, Rule #15 script syntax, theme, disclosure, and attribution checks", async () => {
  const handler = createAppHandler(makeDeps());
  const home = await invoke(handler, { url: "/" });
  assert.equal(home.statusCode, 200);
  const html = home.body;

  // Title, description length (120-160), canonical, Open Graph
  assert.ok(/<title>[^<]+<\/title>/i.test(html));
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert.ok(descMatch, "Missing meta description");
  assert.ok(descMatch[1].length >= 120 && descMatch[1].length <= 160, `Desc len=${descMatch[1].length}`);
  assert.ok(html.includes(`<link rel="canonical" href="${SITE_CANONICAL_URL}" />`));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:url"'));

  // JSON-LD parsing and entity coverage
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(ldMatch, "Missing JSON-LD block");
  const ld = JSON.parse(ldMatch[1]);
  const graph = ld["@graph"];
  assert.ok(Array.isArray(graph));
  const types = new Set(graph.map((n) => n["@type"]));
  assert.ok(types.has("Organization"));
  assert.ok(types.has("WebSite"));
  assert.ok(types.has("SoftwareApplication"));
  assert.ok(types.has("FAQPage"));
  const org = graph.find((n) => n["@type"] === "Organization");
  assert.ok(org.sameAs.length >= 5);
  const faq = graph.find((n) => n["@type"] === "FAQPage");
  assert.ok(faq.mainEntity.length >= 3);
  for (const item of FAQ_ITEMS) {
    assert.ok(stripHtml(html).includes(item.question), `Visible FAQ missing question: ${item.question}`);
  }

  // Inline JS compiles cleanly
  assertInlineScriptsCompile(html, "home /");

  // Headings, TL;DR, table, and SSR word count
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  assert.equal(h1Count, 1);
  const h2Matches = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripHtml(m[1]));
  const qHeadings = h2Matches.filter((h) => /\?$/.test(h));
  assert.ok(qHeadings.length >= 2, `Expected >=2 question H2s, got ${qHeadings.length}`);
  assert.ok(/Quick Summary \(TL;DR\)/i.test(html));
  assert.ok(/<table\b/i.test(html));
  const wordCount = stripHtml(html).split(/\s+/).length;
  assert.ok(wordCount >= 420, `Expected >=420 raw HTML words, got ${wordCount}`);

  // Dark theme default + toggle + NO prefers-color-scheme: light
  assert.ok(html.includes('data-theme="dark"'));
  assert.equal(html.includes("prefers-color-scheme"), false);
  assert.ok(html.includes('id="themeToggleBtn"'));
  assert.ok(html.includes("☀️ Light"));

  // Attribution & FTC disclosure
  assert.ok(html.includes('href="/go/coinstats?src=geckopulse-footer"'));
  assert.ok(html.includes('href="/go/coinstats?src=geckopulse-tab3"'));
  const coinstatsAnchors = [...html.matchAll(/<a[^>]*href="\/go\/coinstats[^"]*"[^>]*>/gi)].map((m) => m[0]);
  assert.equal(coinstatsAnchors.length, 2);
  for (const tag of coinstatsAnchors) {
    assert.ok(tag.includes('rel="noopener noreferrer sponsored"'), `Missing sponsored rel on ${tag}`);
  }
  assert.ok(html.includes("watch-only public addresses only"));
  assert.ok(html.includes("never share seed phrases"));
  assert.ok(html.includes("affiliate link"));
  assert.ok(html.includes("Jupiter Portfolio"));
  assert.ok(html.includes("https://jup.ag/portfolio?utm_source=geckopulse-studio&utm_medium=referral&utm_campaign=fallback"));
  assert.ok(html.includes("https://plugin.jup.ag/plugin-v1.js"));
  assert.equal(html.includes("coinstats.app/r/partner"), false);

  // Privacy / secret leak check
  assertNoSecretsOrPii(html, "home /");
});

test("HTTP router wires /go/coinstats, /api/telemetry/event, and /api/telemetry/summary cleanly", async () => {
  const handler = createAppHandler(makeDeps());

  const redirect = await invoke(handler, {
    url: "/go/coinstats?src=geckopulse-footer&ch=github",
    headers: { "user-agent": BROWSER_UA },
  });
  assert.equal(redirect.statusCode, 302);
  assert.equal(redirect.headers.Location, COINSTATS_AFFILIATE_URL);

  const evt = await invoke(handler, {
    method: "POST",
    url: "/api/telemetry/event",
    headers: { "user-agent": BROWSER_UA, "content-type": "application/json" },
    body: JSON.stringify({ event: "swap_widget_open", slot: "quick_swap", symbol: "JUP" }),
  });
  assert.equal(evt.statusCode, 202);
  assert.equal(JSON.parse(evt.body).counted, true);

  const sum = await invoke(handler, { url: "/api/telemetry/summary" });
  assert.equal(sum.statusCode, 200);
  const summary = JSON.parse(sum.body);
  assert.equal(summary.affiliateClicks.human, 1);
  assert.equal(summary.events.human, 1);
});
