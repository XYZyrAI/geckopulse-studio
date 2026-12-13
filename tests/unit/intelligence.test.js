import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeNarratives,
  buildNarrativeSvgChart,
  computeLiquiditySurvival,
  generateEditorialBrief,
  normalizeOnchainPools,
  parseOhlcvList,
  summarizeSurvivalCohorts,
} from "../../src/analytics/intelligence.js";

test("Liquidity survival scoring differentiates deep established pools from thin launches", () => {
  const now = Date.parse("2026-12-12T12:00:00Z");
  const raw = {
    data: [
      {
        id: "solana_pool_healthy",
        attributes: {
          address: "PoolHealthy",
          name: "JUP / USDC",
          base_token_price_usd: "1.12",
          fdv_usd: "1120000000",
          reserve_in_usd: "18500000",
          volume_usd: { h24: "14000000" },
          price_change_percentage: { h24: "4.5" },
          transactions: { h24: { buys: 2100, sells: 1950 } },
          pool_created_at: "2026-01-15T00:00:00Z",
        },
        relationships: {
          base_token: { data: { id: "solana_JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" } },
          dex: { data: { id: "raydium" } },
        },
      },
      {
        id: "solana_pool_thin",
        attributes: {
          address: "PoolThin",
          name: "MICRO / SOL",
          base_token_price_usd: "0.0004",
          fdv_usd: "4000000",
          reserve_in_usd: "8500",
          volume_usd: { h24: "260000" },
          price_change_percentage: { h24: "-35.0" },
          transactions: { h24: { buys: 90, sells: 310 } },
          pool_created_at: "2026-12-12T06:00:00Z",
        },
        relationships: {
          base_token: { data: { id: "solana_MicroMint" } },
          dex: { data: { id: "pumpswap" } },
        },
      },
    ],
  };

  const pools = normalizeOnchainPools(raw, now);
  const cohorts = summarizeSurvivalCohorts(pools);
  assert.equal(cohorts.pools.length, 2);
  assert.ok(cohorts.pools[0].survival.survivalScore > cohorts.pools[1].survival.survivalScore);
  assert.equal(cohorts.pools[0].survival.verdict, "Healthy Depth");
  assert.equal(cohorts.pools[1].survival.verdict, "Fragile / High Slippage");
  assert.ok(cohorts.pools[1].survival.flags.some((f) => f.includes("Thin liquidity")));
});

test("Narrative rotation & editorial brief generate SVG charts and CoinGecko attribution", () => {
  const markets = [
    { id: "ai16z", symbol: "ai16z", name: "ai16z", current_price: 0.8, market_cap: 800_000_000, total_volume: 240_000_000, price_change_percentage_24h: 12.4, price_change_percentage_7d_in_currency: 31.0 },
    { id: "jupiter", symbol: "jup", name: "Jupiter", current_price: 1.1, market_cap: 1_500_000_000, total_volume: 150_000_000, price_change_percentage_24h: 3.1, price_change_percentage_7d_in_currency: 5.5 },
    { id: "helium", symbol: "hnt", name: "Helium", current_price: 6.2, market_cap: 1_000_000_000, total_volume: 45_000_000, price_change_percentage_24h: -1.2, price_change_percentage_7d_in_currency: 2.0 },
  ];
  const nar = analyzeNarratives(markets);
  assert.equal(nar.leadingNarrative.sector, "AI & Agents");
  assert.ok(nar.leadingNarrative.rotationIndex > 1);
  const narSvg = buildNarrativeSvgChart(nar.sectors);
  assert.ok(narSvg.includes("<svg") && narSvg.includes("CoinGecko API"));

  const candles = parseOhlcvList({
    data: {
      attributes: {
        ohlcv_list: [
          [1797084000, 1.0, 1.15, 0.99, 1.12, 42000],
          [1797080400, 0.98, 1.02, 0.97, 1.0, 31000],
        ],
      },
    },
  });
  assert.equal(candles.length, 2);

  const pool = {
    poolAddress: "Pool1",
    name: "JUP / USDC",
    dex: "raydium",
    baseSymbol: "JUP",
    priceUsd: 1.12,
    fdvUsd: 1_000_000_000,
    reserveUsd: 12_000_000,
    volume24hUsd: 8_000_000,
    priceChange24hPct: 4.5,
    buys24h: 1000,
    sells24h: 920,
    ageHours: 900,
  };
  const survival = computeLiquiditySurvival(pool);
  const brief = generateEditorialBrief({
    tokenSymbol: "JUP",
    tokenName: "Jupiter",
    mintAddress: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    topPool: pool,
    survival,
    solanaOnchain: {
      mintAuthorityRevoked: true,
      freezeAuthorityRevoked: true,
      top10ConcentrationPct: 38.4,
    },
    candles,
  });

  assert.ok(brief.markdownArticle.includes("https://www.coingecko.com/en/api"));
  assert.ok(brief.svgChart.includes("<svg"));
  assert.equal(brief.socialThread.length, 4);
  assert.equal(brief.briefHashHex.length, 64);
});
