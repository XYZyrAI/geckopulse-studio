/**
 * Solana Onchain Token Intelligence, Launchpad Survival Scoring,
 * Narrative Rotation Analytics, Embeddable SVG Charts, and Editorial Media Generator.
 */

import { createHash } from "node:crypto";
import { COINGECKO_ATTRIBUTION } from "../proxy/coingeckoClient.js";

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatUsd(value) {
  const v = num(value, 0);
  if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(2)}B`;
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
  if (v >= 1) return `$${v.toFixed(2)}`;
  return `$${v.toPrecision(4)}`;
}

export function normalizeOnchainPools(rawResponse, nowMs = Date.now()) {
  const items = Array.isArray(rawResponse?.data) ? rawResponse.data : [];
  const includedMap = new Map();
  for (const inc of rawResponse?.included || []) {
    if (inc?.id) includedMap.set(inc.id, inc);
  }

  return items.map((item) => {
    const attr = item.attributes || {};
    const rels = item.relationships || {};
    const baseTokenId = rels.base_token?.data?.id || "";
    const dexId = rels.dex?.data?.id || attr.dex_id || "unknown";
    const baseTokenInc = includedMap.get(baseTokenId);
    const baseMint =
      baseTokenInc?.attributes?.address ||
      (baseTokenId.startsWith("solana_") ? baseTokenId.slice("solana_".length) : "");

    const tx24 = attr.transactions?.h24 || {};
    const createdMs = attr.pool_created_at ? Date.parse(attr.pool_created_at) : nowMs;
    const ageHours = Math.max(0, (nowMs - createdMs) / 3_600_000);

    return {
      poolAddress: attr.address || item.id?.replace(/^solana_/, "") || "",
      name: attr.name || "Unknown Pool",
      dex: dexId,
      baseMint,
      baseSymbol: (attr.name || "").split("/")[0]?.trim() || "TOKEN",
      priceUsd: num(attr.base_token_price_usd),
      fdvUsd: num(attr.fdv_usd),
      marketCapUsd: num(attr.market_cap_usd),
      reserveUsd: num(attr.reserve_in_usd),
      volume24hUsd: num(attr.volume_usd?.h24),
      priceChange24hPct: num(attr.price_change_percentage?.h24),
      buys24h: num(tx24.buys),
      sells24h: num(tx24.sells),
      createdAt: attr.pool_created_at || null,
      ageHours: Number(ageHours.toFixed(1)),
    };
  });
}

export function classifyLaunchpadVenue(dex = "") {
  const d = String(dex).toLowerCase();
  if (d.includes("pump")) return "Pump.fun / PumpSwap";
  if (d.includes("raydium")) return "Raydium";
  if (d.includes("meteora")) return "Meteora";
  if (d.includes("orca")) return "Orca";
  return dex || "Other DEX";
}

export function computeLiquiditySurvival(pool) {
  const reserve = num(pool.reserveUsd);
  const fdv = num(pool.fdvUsd);
  const vol = num(pool.volume24hUsd);
  const buys = num(pool.buys24h);
  const sells = num(pool.sells24h);
  const ageHours = num(pool.ageHours);

  const liquidityToFdvPct = fdv > 0 ? (reserve / fdv) * 100 : 0;
  const turnover24h = reserve > 0 ? vol / reserve : 0;
  const totalTx = buys + sells;
  const buyRatio = totalTx > 0 ? buys / totalTx : 0.5;

  // Score components (0..100 total)
  const depthScore = Math.min(35, Math.log10(Math.max(1, reserve)) * 6.5);
  const floatScore = Math.min(25, liquidityToFdvPct * 2.5);
  const ageScore =
    ageHours >= 720 ? 20 : ageHours >= 168 ? 15 : ageHours >= 24 ? 9 : 4;
  const flowBalanceScore = Math.max(0, 20 - Math.abs(buyRatio - 0.52) * 50);

  const survivalScore = Math.round(
    Math.max(0, Math.min(100, depthScore + floatScore + ageScore + flowBalanceScore))
  );

  const flags = [];
  if (reserve < 25_000) flags.push("Thin liquidity (< $25K reserve)");
  if (fdv > 0 && liquidityToFdvPct < 1.0) flags.push("Low float coverage (< 1% reserve/FDV)");
  if (turnover24h > 15) flags.push("Extreme turnover (> 15x daily reserve)");
  if (totalTx >= 20 && (buyRatio < 0.32 || buyRatio > 0.78)) {
    flags.push("Skewed order flow imbalance");
  }
  if (ageHours < 24) flags.push("Fresh launch (< 24h)");

  let ageBucket = "30d+ Established";
  if (ageHours < 24) ageBucket = "< 24h Launch";
  else if (ageHours < 168) ageBucket = "1-7d Early";
  else if (ageHours < 720) ageBucket = "7-30d Surviving";

  let verdict = "Healthy Depth";
  if (survivalScore < 40) verdict = "Fragile / High Slippage";
  else if (survivalScore < 65) verdict = "Developing Liquidity";

  return {
    survivalScore,
    verdict,
    venue: classifyLaunchpadVenue(pool.dex),
    ageBucket,
    liquidityToFdvPct: Number(liquidityToFdvPct.toFixed(2)),
    turnover24h: Number(turnover24h.toFixed(2)),
    buyRatioPct: Number((buyRatio * 100).toFixed(1)),
    flags,
  };
}

export function summarizeSurvivalCohorts(pools) {
  const enriched = pools.map((pool) => ({
    ...pool,
    survival: computeLiquiditySurvival(pool),
  }));

  const byVenue = new Map();
  for (const item of enriched) {
    const venue = item.survival.venue;
    const prev = byVenue.get(venue) || {
      venue,
      poolCount: 0,
      surviving50Plus: 0,
      totalReserveUsd: 0,
      totalVolume24hUsd: 0,
      scoreSum: 0,
    };
    prev.poolCount += 1;
    if (item.survival.survivalScore >= 50) prev.surviving50Plus += 1;
    prev.totalReserveUsd += item.reserveUsd;
    prev.totalVolume24hUsd += item.volume24hUsd;
    prev.scoreSum += item.survival.survivalScore;
    byVenue.set(venue, prev);
  }

  const venueBreakdown = Array.from(byVenue.values())
    .map((v) => ({
      venue: v.venue,
      poolCount: v.poolCount,
      survivalRatePct: Number(((v.surviving50Plus / v.poolCount) * 100).toFixed(1)),
      avgSurvivalScore: Math.round(v.scoreSum / v.poolCount),
      totalReserveUsd: Math.round(v.totalReserveUsd),
      totalVolume24hUsd: Math.round(v.totalVolume24hUsd),
    }))
    .sort((a, b) => b.totalVolume24hUsd - a.totalVolume24hUsd);

  return { pools: enriched, venueBreakdown };
}

const SECTOR_RULES = [
  { sector: "AI & Agents", keywords: ["ai", "agent", "gpu", "render", "virtual", "compute", "griffain", "ai16z", "arc", "fartcoin", "goat"] },
  { sector: "DePIN & Infra", keywords: ["helium", "hnt", "hivemapper", "nosana", "io.net", "grass", "mobile", "iot", "pyth", "wormhole"] },
  { sector: "DeFi & LST", keywords: ["jup", "jupiter", "ray", "raydium", "orca", "jito", "kamino", "drift", "marinade", "msol", "jitosol", "meteora"] },
  { sector: "Payments & Stable", keywords: ["usdc", "usdt", "pyusd", "usdf", "sol", "wrapped", "pay"] },
  { sector: "Meme & Culture", keywords: ["bonk", "wif", "dogwifhat", "popcat", "pengu", "pnut", "mew", "bome", "moodeng", "trump"] },
];

export function classifySolanaSector(coin) {
  const hay = `${coin.id || ""} ${coin.symbol || ""} ${coin.name || ""}`.toLowerCase();
  for (const rule of SECTOR_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw))) {
      return rule.sector;
    }
  }
  return "Ecosystem & Long Tail";
}

export function analyzeNarratives(markets = []) {
  const buckets = new Map();
  let totalCap = 0;
  let totalVol = 0;

  for (const coin of markets) {
    const cap = num(coin.market_cap);
    const vol = num(coin.total_volume);
    const ch24 = num(coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h);
    const ch7d = num(coin.price_change_percentage_7d_in_currency);
    const sector = classifySolanaSector(coin);

    totalCap += cap;
    totalVol += vol;

    const b = buckets.get(sector) || {
      sector,
      tokenCount: 0,
      marketCapUsd: 0,
      volume24hUsd: 0,
      weighted24hSum: 0,
      weighted7dSum: 0,
      topTokens: [],
    };
    b.tokenCount += 1;
    b.marketCapUsd += cap;
    b.volume24hUsd += vol;
    b.weighted24hSum += ch24 * (cap || 1);
    b.weighted7dSum += ch7d * (cap || 1);
    b.topTokens.push({
      symbol: String(coin.symbol || "").toUpperCase(),
      name: coin.name || "",
      priceUsd: num(coin.current_price),
      change24hPct: Number(ch24.toFixed(2)),
      marketCapUsd: cap,
    });
    buckets.set(sector, b);
  }

  const sectors = Array.from(buckets.values())
    .map((b) => {
      const capSharePct = totalCap > 0 ? (b.marketCapUsd / totalCap) * 100 : 0;
      const volSharePct = totalVol > 0 ? (b.volume24hUsd / totalVol) * 100 : 0;
      const rotationIndex = capSharePct > 0 ? volSharePct / capSharePct : 0;
      const weightDenom = b.marketCapUsd > 0 ? b.marketCapUsd : b.tokenCount;
      b.topTokens.sort((x, y) => y.marketCapUsd - x.marketCapUsd);

      return {
        sector: b.sector,
        tokenCount: b.tokenCount,
        marketCapUsd: Math.round(b.marketCapUsd),
        volume24hUsd: Math.round(b.volume24hUsd),
        capSharePct: Number(capSharePct.toFixed(2)),
        volSharePct: Number(volSharePct.toFixed(2)),
        rotationIndex: Number(rotationIndex.toFixed(2)),
        weighted24hPct: Number((b.weighted24hSum / Math.max(1, weightDenom)).toFixed(2)),
        weighted7dPct: Number((b.weighted7dSum / Math.max(1, weightDenom)).toFixed(2)),
        leaders: b.topTokens.slice(0, 3),
      };
    })
    .sort((a, b) => b.rotationIndex - a.rotationIndex);

  const leadingNarrative = sectors[0] || null;
  const narrativeNote = leadingNarrative
    ? `${leadingNarrative.sector} leads Solana attention rotation (${leadingNarrative.volSharePct}% of 24h volume vs ${leadingNarrative.capSharePct}% of cap, ${leadingNarrative.rotationIndex}x turnover ratio, ${leadingNarrative.weighted24hPct >= 0 ? "+" : ""}${leadingNarrative.weighted24hPct}% 24h).`
    : "No Solana narrative market data available.";

  return { sectors, leadingNarrative, narrativeNote, totalMarketCapUsd: Math.round(totalCap), totalVolume24hUsd: Math.round(totalVol) };
}

export function parseOhlcvList(rawOhlcv) {
  const list = rawOhlcv?.data?.attributes?.ohlcv_list || [];
  // GeckoTerminal / CoinGecko Onchain returns [timestamp, open, high, low, close, volume] newest first.
  return list
    .map((row) => ({
      ts: Number(row[0]),
      open: num(row[1]),
      high: num(row[2]),
      low: num(row[3]),
      close: num(row[4]),
      volume: num(row[5]),
    }))
    .filter((c) => Number.isFinite(c.ts) && c.close > 0)
    .sort((a, b) => a.ts - b.ts);
}

export function buildSvgPriceVolumeChart(candles, title = "Solana Pool Price & Volume") {
  const width = 680;
  const height = 270;
  const padL = 56;
  const padR = 20;
  const padT = 38;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  if (!candles || candles.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <rect width="${width}" height="${height}" rx="12" fill="#0d1320" stroke="#22304a"/>
  <text x="24" y="34" fill="#e5eefc" font-family="system-ui, sans-serif" font-size="14" font-weight="600">${escapeXml(title)}</text>
  <text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#8ea0bf" font-family="system-ui, sans-serif" font-size="13">No OHLCV candles available</text>
  <text x="24" y="${height - 12}" fill="#6e82a3" font-family="system-ui, sans-serif" font-size="11">${escapeXml(COINGECKO_ATTRIBUTION.text)}</text>
</svg>`;
  }

  const closes = candles.map((c) => c.close);
  const vols = candles.map((c) => c.volume);
  const minP = Math.min(...closes);
  const maxP = Math.max(...closes);
  const pSpan = maxP - minP || maxP * 0.02 || 1;
  const maxV = Math.max(...vols, 1);

  const pts = candles.map((c, idx) => {
    const x = padL + (candles.length === 1 ? plotW / 2 : (idx / (candles.length - 1)) * plotW);
    const y = padT + (1 - (c.close - minP) / pSpan) * (plotH * 0.72);
    return { x, y, c };
  });
  const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const firstClose = candles[0].close;
  const lastClose = candles[candles.length - 1].close;
  const pctMove = firstClose > 0 ? ((lastClose - firstClose) / firstClose) * 100 : 0;
  const strokeColor = pctMove >= 0 ? "#4ade80" : "#f87171";

  const barW = Math.max(4, Math.min(18, plotW / Math.max(candles.length * 1.6, 1)));
  const volBars = pts
    .map((p) => {
      const barH = (p.c.volume / maxV) * (plotH * 0.24);
      const y = padT + plotH - barH;
      return `<rect x="${(p.x - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="2" fill="#38bdf8" opacity="0.35"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <rect width="${width}" height="${height}" rx="12" fill="#0d1320" stroke="#22304a"/>
  <text x="20" y="26" fill="#f1f5f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">${escapeXml(title)}</text>
  <text x="${width - 20}" y="26" text-anchor="end" fill="${strokeColor}" font-family="ui-monospace, monospace" font-size="13">${escapeXml(formatUsd(lastClose))} (${pctMove >= 0 ? "+" : ""}${pctMove.toFixed(2)}%)</text>
  ${volBars}
  <polyline fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linejoin="round" points="${polyline}"/>
  <text x="20" y="${padT + 12}" fill="#8ea0bf" font-family="ui-monospace, monospace" font-size="10">${escapeXml(formatUsd(maxP))}</text>
  <text x="20" y="${padT + plotH * 0.72}" fill="#8ea0bf" font-family="ui-monospace, monospace" font-size="10">${escapeXml(formatUsd(minP))}</text>
  <text x="20" y="${height - 12}" fill="#7f93b4" font-family="system-ui, sans-serif" font-size="11">${escapeXml(COINGECKO_ATTRIBUTION.text)} · coingecko.com/en/api</text>
</svg>`;
}

export function buildNarrativeSvgChart(sectors = []) {
  const width = 680;
  const height = 240;
  const top = sectors.slice(0, 5);
  const maxRot = Math.max(...top.map((s) => s.rotationIndex), 1);

  const rows = top
    .map((s, idx) => {
      const y = 52 + idx * 32;
      const barW = Math.max(8, (s.rotationIndex / maxRot) * 280);
      const color = s.weighted24hPct >= 0 ? "#4ade80" : "#f59e0b";
      return `<text x="20" y="${y + 14}" fill="#e2e8f0" font-family="system-ui, sans-serif" font-size="12" font-weight="600">${escapeXml(s.sector)}</text>
  <rect x="195" y="${y + 2}" width="${barW.toFixed(1)}" height="16" rx="4" fill="${color}" opacity="0.85"/>
  <text x="${(203 + barW).toFixed(1)}" y="${y + 14}" fill="#cbd5e1" font-family="ui-monospace, monospace" font-size="11">${s.rotationIndex}x rot · ${s.volSharePct}% vol (${s.weighted24hPct >= 0 ? "+" : ""}${s.weighted24hPct}%)</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Solana Narrative Rotation">
  <rect width="${width}" height="${height}" rx="12" fill="#0d1320" stroke="#22304a"/>
  <text x="20" y="28" fill="#f1f5f9" font-family="system-ui, sans-serif" font-size="14" font-weight="700">Solana Narrative Rotation Index (24h Vol Share / Cap Share)</text>
  ${rows}
  <text x="20" y="${height - 12}" fill="#7f93b4" font-family="system-ui, sans-serif" font-size="11">${escapeXml(COINGECKO_ATTRIBUTION.text)}</text>
</svg>`;
}

export function generateEditorialBrief({
  tokenSymbol,
  tokenName,
  mintAddress,
  topPool,
  survival,
  solanaOnchain,
  candles = [],
}) {
  const sym = (tokenSymbol || topPool?.baseSymbol || "TOKEN").toUpperCase();
  const name = tokenName || topPool?.name || sym;
  const priceStr = formatUsd(topPool?.priceUsd || 0);
  const reserveStr = formatUsd(topPool?.reserveUsd || 0);
  const volStr = formatUsd(topPool?.volume24hUsd || 0);
  const fdvStr = formatUsd(topPool?.fdvUsd || 0);

  const mintStatus =
    solanaOnchain?.mintAuthorityRevoked === true
      ? "Revoked (fixed supply)"
      : solanaOnchain?.mintAuthorityRevoked === false
        ? `Active (${solanaOnchain.mintAuthority})`
        : "Unavailable";
  const freezeStatus =
    solanaOnchain?.freezeAuthorityRevoked === true
      ? "Revoked"
      : solanaOnchain?.freezeAuthorityRevoked === false
        ? `Active (${solanaOnchain.freezeAuthority})`
        : "Unavailable";
  const top10Str =
    solanaOnchain?.top10ConcentrationPct !== undefined
      ? `${solanaOnchain.top10ConcentrationPct}%`
      : "Unavailable";

  const headline = `${sym} Onchain Intelligence Brief: ${survival.verdict} (${survival.survivalScore}/100 Survival Score)`;
  const subheadline = `${name} trades at ${priceStr} on ${survival.venue} with ${reserveStr} pool liquidity against ${fdvStr} FDV (${survival.liquidityToFdvPct}% float coverage).`;

  const flagLine =
    survival.flags.length > 0
      ? survival.flags.join("; ")
      : "No structural liquidity anomalies flagged.";

  const markdownArticle = [
    `# ${headline}`,
    "",
    `> ${subheadline}`,
    "",
    "## Key Market & Onchain Signals",
    "",
    "| Metric | Observed Value | Interpretation |",
    "|---|---:|---|",
    `| Spot Price | ${priceStr} | 24h change: ${topPool?.priceChange24hPct ?? 0}% |`,
    `| Pool Liquidity | ${reserveStr} | ${survival.liquidityToFdvPct}% of ${fdvStr} FDV |`,
    `| 24h DEX Volume | ${volStr} | ${survival.turnover24h}x daily reserve turnover |`,
    `| Order Flow Split | ${survival.buyRatioPct}% buys | ${topPool?.buys24h ?? 0} buys / ${topPool?.sells24h ?? 0} sells |`,
    `| Pool Maturity | ${survival.ageBucket} | Venue: ${survival.venue} |`,
    `| Solana Mint Authority | ${mintStatus} | Checked via Solana Mainnet RPC |`,
    `| Solana Freeze Authority | ${freezeStatus} | Checked via Solana Mainnet RPC |`,
    `| Top-10 Holder Share | ${top10Str} | \`getTokenLargestAccounts\` concentration |`,
    "",
    "## Analytical Verdict",
    "",
    `- **Liquidity Survival Score:** **${survival.survivalScore}/100** (${survival.verdict})`,
    `- **Risk & Microstructure Flags:** ${flagLine}`,
    `- **Solana Mint:** \`${mintAddress}\``,
    "",
    `_${COINGECKO_ATTRIBUTION.text} (${COINGECKO_ATTRIBUTION.coingeckoApiUrl}) and Solana Mainnet JSON-RPC._`,
  ].join("\n");

  const socialThread = [
    `1/4 ${sym} Onchain Brief: Trading at ${priceStr} on ${survival.venue} with ${reserveStr} pool liquidity (${survival.liquidityToFdvPct}% of ${fdvStr} FDV). Survival Score: ${survival.survivalScore}/100 (${survival.verdict}).`,
    `2/4 Order flow & turnover: ${volStr} 24h DEX volume (${survival.turnover24h}x reserve turnover) with ${survival.buyRatioPct}% buy-side flow across ${topPool?.buys24h ?? 0} buys and ${topPool?.sells24h ?? 0} sells.`,
    `3/4 Solana RPC security check for ${mintAddress.slice(0, 6)}...${mintAddress.slice(-4)}: Mint authority ${mintStatus}; Freeze authority ${freezeStatus}; Top-10 holder concentration ${top10Str}.`,
    `4/4 Flags: ${flagLine} | Data via CoinGecko API (coingecko.com/en/api) & GeckoTerminal + Solana RPC.`,
  ];

  const svgChart = buildSvgPriceVolumeChart(candles, `${sym} (${survival.venue}) — Hourly OHLCV`);
  const briefHashHex = createHash("sha256").update(markdownArticle, "utf8").digest("hex");

  return {
    headline,
    subheadline,
    markdownArticle,
    socialThread,
    svgChart,
    briefHashHex,
    attribution: COINGECKO_ATTRIBUTION,
  };
}
