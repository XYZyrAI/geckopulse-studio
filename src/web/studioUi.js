/**
 * GeckoPulse Studio UI & Standalone Embeddable Chart Renderer.
 * Contains zero API keys; all CoinGecko & Solana RPC calls happen server-side.
 * Includes integrated Jupiter Plugin Quick-Swap with live on-chain verified referral fees.
 *
 * Note: Jupiter on-chain integrator fees require Plugin V1 or the Swap API;
 * direct jup.ag/swap/ fallback links carry UTM tags only for attribution.
 */

import { COINGECKO_ATTRIBUTION } from "../proxy/coingeckoClient.js";
import {
  FAQ_ITEMS,
  LAST_UPDATED,
  REPO_URL,
  SITE_CANONICAL_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  buildJsonLdGraph,
} from "./aeoAssets.js";

const JUP_UTM_QUERY =
  "utm_source=geckopulse-studio&utm_medium=referral&utm_campaign=fallback";
const JUP_PORTFOLIO_URL = `https://jup.ag/portfolio?${JUP_UTM_QUERY}`;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderAttributionHtml(extraClass = "") {
  return `<div class="cg-attribution ${extraClass}" data-attribution="coingecko">
  <span>Data powered by</span>
  <a href="${COINGECKO_ATTRIBUTION.coingeckoApiUrl}" target="_blank" rel="noopener noreferrer">CoinGecko API</a>
  <span>&amp;</span>
  <a href="${COINGECKO_ATTRIBUTION.geckoTerminalUrl}" target="_blank" rel="noopener noreferrer">GeckoTerminal</a>
  <span>+ Solana Mainnet RPC</span>
</div>`;
}

export function renderEmbedUsageHtml() {
  const sampleJup = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN";
  const sampleBonk = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
  const sampleWif = "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm";
  const snippet = `<iframe src="${SITE_URL}/embed/chart?mint=${sampleJup}" width="720" height="360" style="border:0;border-radius:14px;overflow:hidden;" loading="lazy" title="GeckoPulse Solana OHLCV Chart"></iframe>`;

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Embeddable Chart Usage — GeckoPulse Studio</title>
  <meta name="description" content="Embed live affiliate-free hourly Solana OHLCV SVG charts via /embed/chart?mint=BASE58_MINT powered by CoinGecko API and GeckoTerminal." />
  <link rel="canonical" href="${SITE_URL}/embed/chart" />
  <style>
    :root {
      --bg: #070b14;
      --card: #0d1320;
      --surface: #070b14;
      --border: #22304a;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #4ade80;
      --blue: #38bdf8;
      --sec-bg: #1e293b;
    }
    :root[data-theme="light"] {
      --bg: #f8fafc;
      --card: #ffffff;
      --surface: #f1f5f9;
      --border: #cbd5e1;
      --text: #0f172a;
      --muted: #475569;
      --accent: #059669;
      --blue: #0284c7;
      --sec-bg: #e2e8f0;
    }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px 16px; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, sans-serif; line-height: 1.55; }
    .wrap { max-width: 760px; margin: 0 auto; background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 20px; }
    h2 { margin: 18px 0 8px; font-size: 15px; }
    p, li { font-size: 14px; color: var(--muted); }
    code, pre { font-family: ui-monospace, monospace; font-size: 12px; }
    pre { background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 12px; overflow-x: auto; white-space: pre-wrap; word-break: break-all; }
    a { color: var(--blue); text-decoration: none; font-weight: 600; }
    a:hover { text-decoration: underline; }
    .links { display: flex; gap: 10px; flex-wrap: wrap; margin: 8px 0 14px; }
    .pill { padding: 6px 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); font-size: 13px; color: var(--accent); }
    button.toggle { background: var(--sec-bg); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 6px 12px; cursor: pointer; font-weight: 600; font-size: 12px; }
    .cg-attribution { font-size: 12px; color: var(--muted); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border); }
    .cg-attribution a { color: var(--accent); }
  </style>
</head>
<body>
  <main class="wrap">
    <div class="top">
      <h1>GeckoPulse Embeddable Chart Endpoint</h1>
      <button id="themeToggleBtn" class="toggle" type="button">☀️ Light</button>
    </div>
    <p>Pass a valid 32-byte Base58 Solana SPL token mint address using the required <code>mint</code> query parameter to render a standalone hourly OHLCV SVG chart card for blogs, dashboards, or newsletters. This endpoint and every rendered chart are completely affiliate-free.</p>
    <h2>Required Query Parameter</h2>
    <ul>
      <li><code>mint</code> (required): Valid Solana Base58 SPL mint address (example: <code>${sampleJup}</code>). Malformed values return HTTP 400.</li>
    </ul>
    <h2>Example Embed URLs</h2>
    <div class="links">
      <a class="pill" href="/embed/chart?mint=${sampleJup}">JUP Chart</a>
      <a class="pill" href="/embed/chart?mint=${sampleBonk}">BONK Chart</a>
      <a class="pill" href="/embed/chart?mint=${sampleWif}">WIF Chart</a>
      <a class="pill" href="${SITE_CANONICAL_URL}" style="color:var(--blue);">Back to GeckoPulse Studio</a>
    </div>
    <h2>Iframe Embed Snippet</h2>
    <pre>${escapeHtml(snippet)}</pre>
    ${renderAttributionHtml()}
  </main>
  <script>
    (function initEmbedTheme() {
      const btn = document.getElementById("themeToggleBtn");
      const apply = (t) => {
        const next = t === "light" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        btn.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
      };
      let saved = "dark";
      try { saved = localStorage.getItem("gp_theme") || "dark"; } catch {}
      apply(saved);
      btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem("gp_theme", next); } catch {}
      });
    })();
  </script>
</body>
</html>`;
}

export function renderEmbedChartHtml({ title, svgChart, mintAddress }) {
  const safeMint = encodeURIComponent(mintAddress);
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} — GeckoPulse Embed</title>
  <style>
    body { margin: 0; padding: 12px; background: #070b14; color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif; }
    .embed-wrap { max-width: 700px; margin: 0 auto; background: #0d1320; border: 1px solid #22304a; border-radius: 14px; padding: 14px; }
    .embed-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 12px; color: #94a3b8; flex-wrap: wrap; gap: 8px; }
    a { color: #4ade80; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .trade-cta { font-weight: 700; color: #38bdf8; }
    svg { width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  <div class="embed-wrap">
    ${svgChart}
    <div class="embed-foot">
      <span>Mint: <code>${escapeHtml(mintAddress)}</code></span>
      <a class="trade-cta" href="/?tab=brief&amp;mint=${safeMint}&amp;swap=1" target="_blank" rel="noopener noreferrer">Trade on GeckoPulse -&gt;</a>
      ${renderAttributionHtml()}
    </div>
  </div>
</body>
</html>`;
}

export function renderStudioHtml() {
  const jsonLd = JSON.stringify(buildJsonLdGraph()).replace(/</g, "\\u003c");
  const faqHtml = FAQ_ITEMS.map(
    (item) => `<div class="faq-item">
        <h3>${escapeHtml(item.question)}</h3>
        <p>${escapeHtml(item.answer)}</p>
      </div>`
  ).join("\n      ");

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(SITE_TITLE)}</title>
  <meta name="description" content="${escapeHtml(SITE_DESCRIPTION)}" />
  <link rel="canonical" href="${SITE_CANONICAL_URL}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="GeckoPulse Studio" />
  <meta property="og:title" content="${escapeHtml(SITE_TITLE)}" />
  <meta property="og:description" content="${escapeHtml(SITE_DESCRIPTION)}" />
  <meta property="og:url" content="${SITE_CANONICAL_URL}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:site" content="@XYZyrA0" />
  <meta name="twitter:title" content="${escapeHtml(SITE_TITLE)}" />
  <meta name="twitter:description" content="${escapeHtml(SITE_DESCRIPTION)}" />
  <script type="application/ld+json">${jsonLd}</script>
  <script src="https://plugin.jup.ag/plugin-v1.js" data-preload defer></script>
  <style>
    :root {
      --bg: #070b14;
      --header-bg: #0a101d;
      --card: #0e1627;
      --surface: #070b14;
      --border: #1e2d4a;
      --text: #e2e8f0;
      --pre-text: #cbd5e1;
      --muted: #94a3b8;
      --accent: #4ade80;
      --accent-ink: #052e16;
      --blue: #38bdf8;
      --blue-ink: #082f49;
      --warn: #f59e0b;
      --sec-bg: #1e293b;
    }
    :root[data-theme="light"] {
      --bg: #f8fafc;
      --header-bg: #ffffff;
      --card: #ffffff;
      --surface: #f1f5f9;
      --border: #cbd5e1;
      --text: #0f172a;
      --pre-text: #1e293b;
      --muted: #475569;
      --accent: #059669;
      --accent-ink: #ffffff;
      --blue: #0284c7;
      --blue-ink: #ffffff;
      --warn: #b45309;
      --sec-bg: #e2e8f0;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; transition: background 0.15s ease, color 0.15s ease; }
    header { border-bottom: 1px solid var(--border); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: var(--header-bg); }
    .brand { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .brand span { color: var(--accent); }
    .cg-attribution { font-size: 12px; color: var(--muted); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .cg-attribution a { color: var(--accent); text-decoration: none; font-weight: 600; }
    main { max-width: 1180px; margin: 0 auto; padding: 20px 24px 48px; }
    .aeo-tldr { font-size: 13.5px; color: var(--pre-text); padding: 12px 16px; border-left: 3px solid var(--accent); }
    .aeo-tldr strong { color: var(--text); }
    .tabs { display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
    .tab-btn { background: var(--card); color: var(--muted); border: 1px solid var(--border); border-radius: 8px; padding: 9px 14px; cursor: pointer; font-weight: 600; }
    .tab-btn.active { color: var(--accent-ink); background: var(--accent); border-color: var(--accent); }
    .panel { display: none; }
    .panel.active { display: block; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 9px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    th { color: var(--muted); font-weight: 600; font-size: 12px; text-transform: uppercase; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .badge-ok { background: #14532d; color: #86efac; }
    .badge-mid { background: #451a03; color: #fcd34d; }
    .badge-bad { background: #450a0a; color: #fca5a5; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    input[type="text"] { flex: 1; min-width: 280px; background: var(--surface); border: 1px solid var(--border); color: var(--text); border-radius: 8px; padding: 10px 12px; font-family: ui-monospace, monospace; font-size: 13px; }
    button.primary { background: var(--blue); color: var(--blue-ink); border: none; border-radius: 8px; padding: 10px 16px; font-weight: 700; cursor: pointer; }
    button.swap-btn { background: var(--accent); color: var(--accent-ink); border: none; border-radius: 8px; padding: 8px 14px; font-weight: 700; cursor: pointer; }
    button.row-swap { background: var(--accent); color: var(--accent-ink); border: none; border-radius: 6px; padding: 4px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
    button.row-swap.caution { background: #451a03; color: #fcd34d; border: 1px solid #92400e; }
    button.secondary { background: var(--sec-bg); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; font-weight: 600; cursor: pointer; }
    pre, textarea { width: 100%; background: var(--surface); color: var(--pre-text); border: 1px solid var(--border); border-radius: 8px; padding: 12px; font-family: ui-monospace, monospace; font-size: 12px; overflow-x: auto; }
    .fee-pill { display: inline-block; margin-top: 8px; padding: 4px 9px; border-radius: 6px; background: var(--surface); border: 1px solid var(--border); font-size: 12px; color: var(--muted); }
    .plugin-host { margin-top: 12px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; background: var(--surface); }
    .muted { color: var(--muted); font-size: 13px; }
    svg { max-width: 100%; height: auto; }
    .aeo-docs { margin-top: 28px; display: grid; gap: 16px; }
    .aeo-docs h2 { margin: 0 0 8px; font-size: 17px; }
    .aeo-docs p { margin: 0 0 10px; font-size: 14px; color: var(--pre-text); }
    .aeo-docs a { color: var(--blue); text-decoration: none; font-weight: 600; }
    .aeo-docs a:hover { text-decoration: underline; }
    .faq-item { border-top: 1px solid var(--border); padding-top: 10px; margin-top: 10px; }
    .faq-item:first-of-type { border-top: none; padding-top: 0; margin-top: 0; }
    .faq-item h3 { margin: 0 0 4px; font-size: 14px; color: var(--text); }
    .faq-item p { margin: 0; font-size: 13.5px; color: var(--muted); }
    .app-footer { max-width: 1180px; margin: 0 auto 28px; padding: 14px 24px 0; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); }
    .app-footer a { color: var(--accent); text-decoration: none; font-weight: 600; }
    .app-footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1 class="brand">Gecko<span>Pulse</span> Studio</h1>
      <div class="muted">Solana Launchpad Survival, Narrative Rotation &amp; Editorial Media Generator</div>
    </div>
    <div class="row">
      <button id="themeToggleBtn" class="secondary" type="button">☀️ Light</button>
      <button id="walletBtn" class="secondary" type="button">Connect Phantom / Solflare</button>
      ${renderAttributionHtml()}
    </div>
  </header>

  <main>
    <aside class="card aeo-tldr" aria-label="Quick Summary">
      <strong>Quick Summary (TL;DR):</strong> GeckoPulse Studio is a free Solana token intelligence workbench combining server-side CoinGecko Onchain and Ecosystem data with Solana Mainnet RPC. It scores DEX pool survival from 0 to 100, tracks sector narrative rotation, verifies SPL mint and freeze authorities, and exports affiliate-free OHLCV SVG embeds, Markdown briefs, and X threads.
    </aside>

    <div class="tabs">
      <button class="tab-btn active" data-tab="pulse">1. Launchpad &amp; Liquidity Survival</button>
      <button class="tab-btn" data-tab="narratives">2. Narrative Rotation</button>
      <button class="tab-btn" data-tab="brief">3. Token Deep-Dive &amp; Brief Studio</button>
    </div>

    <section id="tab-pulse" class="panel active">
      <div class="card">
        <div class="row" style="justify-content: space-between;">
          <h2 style="margin:0;font-size:17px;">Solana Venue Survival Cohorts</h2>
          <button id="refreshPulseBtn" class="secondary" type="button">Refresh Live Data</button>
        </div>
        <p class="muted">Scores trending and new Solana pools by reserve depth, reserve-to-FDV float coverage, turnover, order flow, and pool age.</p>
        <div id="venueGrid" class="grid"></div>
        <div style="margin-top:12px;">${renderAttributionHtml()}</div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Trending &amp; Newly Launched Solana Pools</h3>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr><th>Pool</th><th>Venue</th><th>Price</th><th>Reserve</th><th>24h Vol</th><th>Float %</th><th>Survival</th><th>Action</th></tr>
            </thead>
            <tbody id="poolsBody"></tbody>
          </table>
        </div>
        <div style="margin-top:12px;">${renderAttributionHtml()}</div>
      </div>
    </section>

    <section id="tab-narratives" class="panel">
      <div class="card">
        <h2 style="margin:0;font-size:17px;">Solana Narrative Rotation</h2>
        <p id="narrativeNote" class="muted">Loading Solana ecosystem category rotation...</p>
        <div id="narrativeSvg"></div>
        <div style="overflow-x:auto; margin-top:14px;">
          <table>
            <thead>
              <tr><th>Sector</th><th>Tokens</th><th>Cap Share</th><th>24h Vol Share</th><th>Rotation</th><th>24h %</th><th>Leaders</th></tr>
            </thead>
            <tbody id="narrativesBody"></tbody>
          </table>
        </div>
        <div style="margin-top:12px;">${renderAttributionHtml()}</div>
      </div>
    </section>

    <section id="tab-brief" class="panel">
      <div class="card">
        <h2 style="margin:0;font-size:17px;">Generate Research Brief, Embed Chart &amp; X Thread</h2>
        <p class="muted">Combines CoinGecko Onchain pools/OHLCV with Solana Mainnet RPC mint/freeze authority and top-10 concentration.</p>
        <div class="row">
          <input id="mintInput" type="text" value="JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" placeholder="Enter Solana SPL Mint Address" />
          <button id="genBriefBtn" class="primary" type="button">Generate Brief</button>
        </div>
        <div class="row" style="margin-top:10px;">
          <button class="secondary quick-mint" data-mint="JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" type="button">JUP</button>
          <button class="secondary quick-mint" data-mint="DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" type="button">BONK</button>
          <button class="secondary quick-mint" data-mint="EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" type="button">WIF</button>
        </div>
      </div>

      <div id="briefOutput" style="display:none;">
        <div class="card">
          <h3 id="briefHeadline" style="margin-top:0;"></h3>
          <p id="briefSub" class="muted"></p>
          <div id="briefChart"></div>
          <div class="row" style="margin-top:10px;">
            <a id="embedLink" href="#" target="_blank" rel="noopener noreferrer" style="color:var(--blue);font-size:13px;">Open Standalone Embeddable Chart</a>
            <button id="quickSwapBtn" class="swap-btn" type="button">Quick Swap</button>
            <button id="attestMemoBtn" class="secondary" type="button">Preview Solana Memo Attestation</button>
          </div>
          <div id="pulseRefBadge" class="fee-pill">Checking on-chain fee readiness...</div>
          <div class="muted" style="font-size:12px;margin-top:6px;">Optional multi-chain tracking (watch-only public addresses only — never share seed phrases): <a href="/go/coinstats?src=geckopulse-tab3" data-affiliate="coinstats" target="_blank" rel="noopener noreferrer sponsored" style="color:var(--accent);">CoinStats</a> (affiliate link — free tier available) · Free Solana-only: <a href="${JUP_PORTFOLIO_URL}" data-jup-fallback="portfolio" target="_blank" rel="noopener noreferrer" style="color:var(--blue);">Jupiter Portfolio</a></div>
          <div id="pulsePluginHost" class="plugin-host" style="display:none;"></div>
          <pre id="memoOut" style="display:none;margin-top:10px;"></pre>
          <div style="margin-top:10px;">${renderAttributionHtml()}</div>
        </div>
        <div class="grid">
          <div class="card">
            <h3 style="margin-top:0;">Markdown Research Brief</h3>
            <textarea id="briefMd" rows="16" readonly></textarea>
          </div>
          <div class="card">
            <h3 style="margin-top:0;">Ready-to-Post X / Media Thread</h3>
            <textarea id="briefThread" rows="16" readonly></textarea>
          </div>
        </div>
      </div>
    </section>

    <section class="aeo-docs" aria-label="Methodology, Fee Disclosure, and FAQ">
      <article class="card">
        <h2>How Does GeckoPulse Score Solana Liquidity Survival?</h2>
        <p>Many Solana tokens look active on spot price charts while carrying thin reserves that collapse on modest selling. GeckoPulse Studio fetches trending and newly launched pools server-side from CoinGecko Onchain API (or GeckoTerminal fallback) and computes a transparent 0-100 Survival Score covering reserve depth (35 points), reserve-to-FDV float coverage (25 points), pool maturity (20 points across under 24h, 1-7d, 7-30d, and 30d+), and 24-hour buy/sell balance (20 points).</p>
        <p>When inspecting an individual mint in Tab 3, the server also queries Solana Mainnet JSON-RPC to decode the raw 82-byte SPL Token Mint layout for mint and freeze authority status and measures top-10 holder concentration via <code>getTokenLargestAccounts</code>. Authors can preview a compact SHA-256 Memo payload for on-chain attestation or embed the live hourly SVG chart at <a href="/embed/chart">/embed/chart</a>.</p>
      </article>

      <article class="card">
        <h2>How Are Fees, Data Attribution, and Portfolio Tracking Handled?</h2>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr><th>Capability / Route</th><th>Cost / Integrator Fee</th><th>Execution &amp; Data Path</th><th>Affiliate Status</th></tr>
            </thead>
            <tbody>
              <tr><td>Analytics, Narratives &amp; Brief Studio (<code>/</code>)</td><td>Free ($0)</td><td>Server-side CoinGecko API proxy + Solana Mainnet RPC</td><td>Opt-in footer &amp; Tab 3 link only</td></tr>
              <tr><td>Embeddable Chart &amp; Usage Guide (<code>/embed/chart</code>)</td><td>Free ($0)</td><td>Standalone hourly OHLCV SVG + CoinGecko attribution</td><td>100% affiliate-free</td></tr>
              <tr><td>Jupiter Plugin V1 Quick-Swap</td><td>50 bps gross (40 bps net; 20% Jupiter split)</td><td>In-page widget after on-chain <code>/api/referral-config</code> check</td><td>Non-affiliate DEX fee</td></tr>
              <tr><td>Jupiter Swap V2 Router (API readiness)</td><td>15 bps (0% Jupiter cut)</td><td>On-chain verified WSOL/USDC/USDT fee ATAs</td><td>Non-affiliate DEX fee</td></tr>
              <tr><td>Direct <code>jup.ag</code> Fallback Links</td><td>0 bps integrator fee</td><td>UTM-tagged external link (URL params do not set on-chain fees)</td><td>Non-affiliate fallback</td></tr>
              <tr><td>Optional Multi-Chain Portfolio Link</td><td>Free tier or paid plan</td><td>Watch-only public addresses (CoinStats, Jupiter Portfolio)</td><td>FTC-disclosed via <code>/go/coinstats</code></td></tr>
            </tbody>
          </table>
        </div>
        <p class="muted" style="margin-top:10px;">Source code: <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">XYZyrAI/geckopulse-studio</a> · Discovery docs: <a href="/llms.txt">/llms.txt</a> · <a href="/llms-full.txt">/llms-full.txt</a> · Sibling apps: <a href="https://longtail-microstructure-terminal.vercel.app/" target="_blank" rel="noopener noreferrer">LongTail Terminal</a> and <a href="https://geckosentinel-mcp.vercel.app/" target="_blank" rel="noopener noreferrer">GeckoSentinel MCP</a> · Last updated: ${LAST_UPDATED}</p>
      </article>

      <article class="card">
        <h2>Frequently Asked Questions</h2>
      ${faqHtml}
      </article>
    </section>
  </main>

  <footer class="app-footer" data-partner="coinstats">
    <span>Optional multi-chain tracking (watch-only public addresses only — never share seed phrases): <a href="/go/coinstats?src=geckopulse-footer" data-affiliate="coinstats" target="_blank" rel="noopener noreferrer sponsored">CoinStats</a> (affiliate link — free tier available) · Free Solana-only: <a href="${JUP_PORTFOLIO_URL}" data-jup-fallback="portfolio" target="_blank" rel="noopener noreferrer">Jupiter Portfolio</a></span>
  </footer>

  <script>
    const SOL_MINT = "So11111111111111111111111111111111111111112";
    const JUP_UTM_QUERY = "${JUP_UTM_QUERY}";
    const SAFE_TOKEN_RE = /^[a-z0-9._-]{1,64}$/i;
    const SAFE_SYMBOL_RE = /^[a-z0-9._-]{1,16}$/i;

    const cleanToken = (v) => {
      const s = String(v || "").trim();
      return SAFE_TOKEN_RE.test(s) ? s.toLowerCase() : "";
    };
    const cleanSymbol = (v) => {
      const s = String(v || "").trim();
      return SAFE_SYMBOL_RE.test(s) ? s.toUpperCase() : "";
    };

    const pageParams = new URLSearchParams(window.location.search);
    const attributionCtx = {
      utm_source: cleanToken(pageParams.get("utm_source")),
      utm_medium: cleanToken(pageParams.get("utm_medium")),
      utm_campaign: cleanToken(pageParams.get("utm_campaign")),
      src: cleanToken(pageParams.get("src")),
    };

    function hydrateAffiliateLinks() {
      const ch = attributionCtx.utm_source || attributionCtx.src;
      document.querySelectorAll('a[data-affiliate="coinstats"]').forEach((link) => {
        try {
          const u = new URL(link.getAttribute("href"), window.location.origin);
          if (ch) u.searchParams.set("ch", ch);
          if (attributionCtx.utm_campaign) u.searchParams.set("utm_campaign", attributionCtx.utm_campaign);
          link.setAttribute("href", u.pathname + u.search);
        } catch {}
      });
    }

    function sendTelemetry(eventName, extra) {
      try {
        const body = JSON.stringify({
          event: eventName,
          slot: extra && extra.slot ? String(extra.slot).slice(0, 32) : "",
          symbol: extra && extra.symbol ? cleanSymbol(extra.symbol) : "",
          utm_source: attributionCtx.utm_source || attributionCtx.src,
          utm_medium: attributionCtx.utm_medium,
          utm_campaign: attributionCtx.utm_campaign,
          path: window.location.pathname || "/",
        });
        if (navigator.sendBeacon) {
          const blob = new Blob([body], { type: "application/json" });
          if (navigator.sendBeacon("/api/telemetry/event", blob)) return;
        }
        fetch("/api/telemetry/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});
      } catch {}
    }

    const fmtUsd = (v) => {
      const n = Number(v || 0);
      if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
      if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
      if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
      return "$" + (n >= 1 ? n.toFixed(2) : n.toPrecision(4));
    };

    (function initTheme() {
      const btn = document.getElementById("themeToggleBtn");
      const apply = (t) => {
        const next = t === "light" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        btn.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
      };
      let saved = "dark";
      try { saved = localStorage.getItem("gp_theme") || "dark"; } catch {}
      apply(saved);
      btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem("gp_theme", next); } catch {}
      });
    })();

    let referralCfg = null;
    let lastBriefData = null;
    let lastQuoteKey = "";

    function activeSymbol() {
      return cleanSymbol(lastBriefData && lastBriefData.topPool && lastBriefData.topPool.baseSymbol);
    }

    async function loadReferralConfig() {
      const badge = document.getElementById("pulseRefBadge");
      try {
        const res = await fetch("/api/referral-config");
        referralCfg = await res.json();
        const p = referralCfg.plugin || {};
        if (p.ready) {
          badge.textContent = "Quick-Swap fee live: " + p.configuredBps + " bps (" + p.netIntegratorBps + " bps net after 20% Jupiter split).";
        } else {
          badge.textContent = "0 bps active today (Quick-Swap works immediately; fee auto-activates after referral PDA init).";
        }
      } catch {
        badge.textContent = "0 bps active (fee readiness check unavailable).";
      }
    }

    function openQuickSwap(outputMint) {
      const mint = (outputMint || document.getElementById("mintInput").value || "").trim();
      const host = document.getElementById("pulsePluginHost");
      host.style.display = "block";
      host.style.height = "480px";
      sendTelemetry("swap_widget_open", { slot: "quick_swap", symbol: activeSymbol() });
      if (!window.Jupiter || typeof window.Jupiter.init !== "function") {
        const fallbackHref = "https://jup.ag/swap/SOL-" + encodeURIComponent(mint) + "?" + JUP_UTM_QUERY;
        host.innerHTML = '<div style="padding:14px;font-size:13px;">Jupiter Plugin is loading. Retry shortly or <a style="color:#4ade80" data-jup-fallback="swap" target="_blank" rel="noopener noreferrer" href="' + fallbackHref + '">open on jup.ag</a>.</div>';
        return;
      }
      const formProps = {
        initialInputMint: SOL_MINT,
        initialOutputMint: mint,
      };
      if (referralCfg && referralCfg.plugin && referralCfg.plugin.ready && referralCfg.plugin.referralAccount) {
        formProps.referralAccount = referralCfg.plugin.referralAccount;
        formProps.referralFee = referralCfg.plugin.configuredBps;
      }
      window.Jupiter.init({
        displayMode: "integrated",
        integratedTargetId: "pulsePluginHost",
        containerStyles: { height: "480px" },
        defaultExplorer: "Solscan",
        formProps,
        onFormUpdate: (form) => {
          const hasAmt = Boolean(form && form.fromAmount && Number(form.fromAmount) > 0);
          const sym = activeSymbol();
          const key = mint.slice(0, 6) + ":" + sym;
          if (hasAmt && key !== lastQuoteKey) {
            lastQuoteKey = key;
            sendTelemetry("swap_quote", { slot: "plugin_quote", symbol: sym });
          }
        },
        onSuccess: () => {
          // Never send wallet addresses or tx signatures in telemetry.
          sendTelemetry("swap_tx_built", { slot: "plugin_success", symbol: activeSymbol() });
        },
      });
      host.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    document.addEventListener("click", (e) => {
      const link = e.target && e.target.closest ? e.target.closest('a[href^="https://jup.ag/"]') : null;
      if (!link) return;
      sendTelemetry("jup_fallback_click", {
        slot: link.getAttribute("data-jup-fallback") || "jup_link",
        symbol: activeSymbol(),
      });
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
      });
    });

    document.getElementById("walletBtn").addEventListener("click", async () => {
      const provider = (window.phantom && window.phantom.solana) || window.solana || window.solflare;
      if (!provider || !provider.connect) {
        alert("No Solana browser wallet detected (install Phantom or Solflare to sign Memo attestations).");
        return;
      }
      const res = await provider.connect();
      const pk = res.publicKey?.toString() || "Connected";
      document.getElementById("walletBtn").textContent = pk.slice(0, 4) + "..." + pk.slice(-4);
    });

    async function loadPulse() {
      const res = await fetch("/api/pulse");
      const data = await res.json();
      const venueGrid = document.getElementById("venueGrid");
      venueGrid.innerHTML = (data.venueBreakdown || []).map((v) =>
        '<div class="card" style="margin:0;"><strong>' + v.venue + '</strong><div class="muted">' +
        v.poolCount + ' pools · Avg survival ' + v.avgSurvivalScore + '/100</div><div>50+ survival rate: <b>' +
        v.survivalRatePct + '%</b> · Vol: ' + fmtUsd(v.totalVolume24hUsd) + '</div></div>'
      ).join("");

      const tbody = document.getElementById("poolsBody");
      tbody.innerHTML = (data.pools || []).slice(0, 15).map((p) => {
        const sc = p.survival.survivalScore;
        const cls = sc >= 65 ? "badge-ok" : sc >= 40 ? "badge-mid" : "badge-bad";
        const btnCls = sc < 40 ? "row-swap caution" : "row-swap";
        const btnLabel = sc < 40 ? "Caution Swap" : "Swap";
        return '<tr><td><a href="#" class="inspect-mint" data-mint="' + p.baseMint + '" style="color:#38bdf8;">' +
          p.name + '</a></td><td>' + p.survival.venue + '</td><td>' + fmtUsd(p.priceUsd) + '</td><td>' +
          fmtUsd(p.reserveUsd) + '</td><td>' + fmtUsd(p.volume24hUsd) + '</td><td>' + p.survival.liquidityToFdvPct +
          '%</td><td><span class="badge ' + cls + '">' + sc + '/100</span></td><td><button type="button" class="' + btnCls + '" data-mint="' + p.baseMint + '" data-score="' + sc + '">' + btnLabel + '</button></td></tr>';
      }).join("");

      document.querySelectorAll(".inspect-mint").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          if (!a.dataset.mint) return;
          document.getElementById("mintInput").value = a.dataset.mint;
          document.querySelector('[data-tab="brief"]').click();
          loadBrief();
        });
      });

      document.querySelectorAll(".row-swap").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const mint = btn.dataset.mint;
          const sc = Number(btn.dataset.score || 0);
          if (!mint) return;
          if (sc < 40) {
            const ok = confirm("Low liquidity survival score (" + sc + "/100). Continue to Quick Swap review?");
            if (!ok) return;
          }
          document.getElementById("mintInput").value = mint;
          document.querySelector('[data-tab="brief"]').click();
          await loadBrief();
          openQuickSwap(mint);
        });
      });
    }

    async function loadNarratives() {
      const res = await fetch("/api/narratives");
      const data = await res.json();
      document.getElementById("narrativeNote").textContent = data.narrativeNote || "";
      document.getElementById("narrativeSvg").innerHTML = data.svgChart || "";
      document.getElementById("narrativesBody").innerHTML = (data.sectors || []).map((s) =>
        '<tr><td><b>' + s.sector + '</b></td><td>' + s.tokenCount + '</td><td>' + s.capSharePct +
        '%</td><td>' + s.volSharePct + '%</td><td>' + s.rotationIndex + 'x</td><td>' + s.weighted24hPct +
        '%</td><td>' + s.leaders.map((l) => l.symbol).join(", ") + '</td></tr>'
      ).join("");
    }

    async function loadBrief() {
      const mint = document.getElementById("mintInput").value.trim();
      const res = await fetch("/api/token-brief?mint=" + encodeURIComponent(mint));
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to generate brief");
        return;
      }
      lastBriefData = data;
      document.getElementById("briefOutput").style.display = "block";
      document.getElementById("briefHeadline").textContent = data.brief.headline;
      document.getElementById("briefSub").textContent = data.brief.subheadline;
      document.getElementById("briefChart").innerHTML = data.brief.svgChart;
      document.getElementById("briefMd").value = data.brief.markdownArticle;
      document.getElementById("briefThread").value = data.brief.socialThread.join("\\n\\n");
      document.getElementById("embedLink").href = "/embed/chart?mint=" + encodeURIComponent(mint);
    }

    document.getElementById("refreshPulseBtn").addEventListener("click", loadPulse);
    document.getElementById("genBriefBtn").addEventListener("click", loadBrief);
    document.getElementById("quickSwapBtn").addEventListener("click", () => openQuickSwap());
    document.querySelectorAll(".quick-mint").forEach((b) => {
      b.addEventListener("click", () => {
        document.getElementById("mintInput").value = b.dataset.mint;
        loadBrief();
      });
    });
    document.getElementById("attestMemoBtn").addEventListener("click", () => {
      if (!lastBriefData) return;
      const box = document.getElementById("memoOut");
      box.style.display = "block";
      box.textContent = JSON.stringify(lastBriefData.solanaMemo, null, 2);
    });

    (async function boot() {
      hydrateAffiliateLinks();
      await loadReferralConfig();
      const tabParam = pageParams.get("tab");
      const mintParam = (pageParams.get("mint") || "").trim();
      if (mintParam) document.getElementById("mintInput").value = mintParam;
      if (tabParam === "brief" || mintParam) {
        document.querySelector('[data-tab="brief"]').click();
        await loadBrief();
        if (pageParams.get("swap") === "1") {
          setTimeout(() => openQuickSwap(mintParam), 300);
        }
      }
      loadPulse().catch(console.error);
      loadNarratives().catch(console.error);
    })();
  </script>
</body>
</html>`;
}
