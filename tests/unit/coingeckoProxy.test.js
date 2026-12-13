import test from "node:test";
import assert from "node:assert/strict";
import { COINGECKO_ATTRIBUTION, CoinGeckoClient } from "../../src/proxy/coingeckoClient.js";

test("CoinGeckoClient selects pro/demo/public headers and caches responses", async () => {
  let calls = 0;
  const seen = [];
  const fakeFetch = async (url, opts) => {
    calls += 1;
    seen.push({ url, headers: opts.headers });
    return {
      ok: true,
      status: 200,
      json: async () => ({ data: [{ id: "solana_pool1" }] }),
    };
  };

  const pro = new CoinGeckoClient({ proApiKey: "CG-TEST-PRO-KEY", fetchImpl: fakeFetch });
  assert.equal(pro.mode, "pro");
  await pro.getSolanaTrendingPools();
  await pro.getSolanaTrendingPools(); // cached hit
  assert.equal(calls, 1);
  assert.equal(seen[0].headers["x-cg-pro-api-key"], "CG-TEST-PRO-KEY");
  assert.ok(seen[0].url.startsWith("https://pro-api.coingecko.com/api/v3/onchain/"));

  const pub = new CoinGeckoClient({ fetchImpl: fakeFetch });
  assert.equal(pub.mode, "public");
  await pub.getSolanaNewPools();
  assert.ok(seen[1].url.startsWith("https://api.geckoterminal.com/api/v2/networks/solana/new_pools"));
  assert.equal(COINGECKO_ATTRIBUTION.coingeckoApiUrl, "https://www.coingecko.com/en/api");
});
