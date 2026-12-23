import test from "node:test";
import assert from "node:assert/strict";
import { createAppHandler } from "../../src/server/app.js";

const JUP_MINT = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN";

function invokeHandler(handler, urlPath) {
  return new Promise((resolve) => {
    const req = { method: "GET", url: urlPath };
    const res = {
      statusCode: 200,
      headers: {},
      writeHead(code, headers) {
        this.statusCode = code;
        this.headers = headers || {};
      },
      end(body) {
        resolve({ statusCode: this.statusCode, headers: this.headers, body: String(body || "") });
      },
    };
    handler(req, res);
  });
}

function makeMockDeps() {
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
      getSolanaEcosystemMarkets: async () => [
        {
          id: "ai16z",
          symbol: "ai16z",
          name: "ai16z",
          current_price: 0.9,
          market_cap: 500_000_000,
          total_volume: 160_000_000,
          price_change_percentage_24h: 11.2,
          price_change_percentage_7d_in_currency: 24.0,
        },
      ],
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
        checkedAt: "2026-12-23T17:00:00Z",
        wallet: "86eGFadh1MvmiGLSnGCHarEE7MxANL3ezcEHJgGPE5HW",
        router: { configuredBps: 15, activeMints: {}, missingMints: [], ready: false, accounts: {} },
        plugin: { configuredBps: 50, netIntegratorBps: 40, ready: false, referralActive: false, referralAccount: null },
      }),
    },
  };
}

test("Studio HTTP routes return analytics, attribution, embed chart, and leak zero API keys", async () => {
  const handler = createAppHandler(makeMockDeps());

  const home = await invokeHandler(handler, "/");
  assert.equal(home.statusCode, 200);
  assert.ok(home.body.includes("https://www.coingecko.com/en/api"));
  assert.ok(home.body.includes("https://plugin.jup.ag/plugin-v1.js"));
  assert.ok(home.body.includes('data-theme="dark"'));
  assert.ok(home.body.includes("themeToggleBtn"));
  assert.equal(home.body.includes("prefers-color-scheme"), false);
  assert.ok(!home.body.includes("x-cg-pro-api-key"));
  assert.ok(!home.body.includes("COINGECKO_PRO_API_KEY"));

  const refCfg = await invokeHandler(handler, "/api/referral-config");
  assert.equal(refCfg.statusCode, 200);
  assert.equal(JSON.parse(refCfg.body).plugin.ready, false);

  const pulse = await invokeHandler(handler, "/api/pulse");
  assert.equal(pulse.statusCode, 200);
  const pulseJson = JSON.parse(pulse.body);
  assert.equal(pulseJson.pools.length, 1);
  assert.equal(pulseJson.attribution.coingeckoApiUrl, "https://www.coingecko.com/en/api");

  const narratives = await invokeHandler(handler, "/api/narratives");
  assert.equal(narratives.statusCode, 200);
  const narJson = JSON.parse(narratives.body);
  assert.equal(narJson.leadingNarrative.sector, "AI & Agents");

  const brief = await invokeHandler(handler, `/api/token-brief?mint=${JUP_MINT}`);
  assert.equal(brief.statusCode, 200);
  const briefJson = JSON.parse(brief.body);
  assert.equal(briefJson.solanaOnchain.mintAuthorityRevoked, true);
  assert.ok(briefJson.solanaMemo.memo.startsWith("GeckoPulse|mint="));

  const embed = await invokeHandler(handler, `/embed/chart?mint=${JUP_MINT}`);
  assert.equal(embed.statusCode, 200);
  assert.ok(embed.body.includes("<svg") && embed.body.includes("CoinGecko API"));
  assert.ok(embed.body.includes("Trade on GeckoPulse"));
  assert.ok(embed.body.includes("swap=1"));

  const badMint = await invokeHandler(handler, "/api/token-brief?mint=not-a-mint");
  assert.equal(badMint.statusCode, 400);

  const action = await invokeHandler(handler, `/api/actions/brief?mint=${JUP_MINT}`);
  assert.equal(action.statusCode, 200);
  assert.ok(JSON.parse(action.body).links.actions[0].href.includes(JUP_MINT));
});
