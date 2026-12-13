/**
 * GeckoPulse Studio UI & Standalone Embeddable Chart Renderer.
 * Contains zero API keys; all CoinGecko & Solana RPC calls happen server-side.
 */

import { COINGECKO_ATTRIBUTION } from "../proxy/coingeckoClient.js";

export function renderAttributionHtml(extraClass = "") {
  return `<div class="cg-attribution ${extraClass}" data-attribution="coingecko">
  <span>Data powered by</span>
  <a href="${COINGECKO_ATTRIBUTION.coingeckoApiUrl}" target="_blank" rel="noopener noreferrer">CoinGecko API</a>
  <span>&amp;</span>
  <a href="${COINGECKO_ATTRIBUTION.geckoTerminalUrl}" target="_blank" rel="noopener noreferrer">GeckoTerminal</a>
  <span>+ Solana Mainnet RPC</span>
</div>`;
}

export function renderEmbedChartHtml({ title, svgChart, mintAddress }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — GeckoPulse Embed</title>
  <style>
    body { margin: 0; padding: 12px; background: #070b14; color: #e2e8f0; font-family: system-ui, -apple-system, sans-serif; }
    .embed-wrap { max-width: 700px; margin: 0 auto; background: #0d1320; border: 1px solid #22304a; border-radius: 14px; padding: 14px; }
    .embed-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 12px; color: #94a3b8; flex-wrap: wrap; gap: 8px; }
    a { color: #4ade80; text-decoration: none; }
    a:hover { text-decoration: underline; }
    svg { width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  <div class="embed-wrap">
    ${svgChart}
    <div class="embed-foot">
      <span>Mint: <code>${mintAddress}</code></span>
      ${renderAttributionHtml()}
    </div>
  </div>
</body>
</html>`;
}

export function renderStudioHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GeckoPulse Studio — Solana Intelligence &amp; Media Generator</title>
  <style>
    :root {
      --bg: #070b14;
      --card: #0e1627;
      --border: #1e2d4a;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #4ade80;
      --blue: #38bdf8;
      --warn: #f59e0b;
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; }
    header { border-bottom: 1px solid var(--border); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: #0a101d; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
    .brand span { color: var(--accent); }
    .cg-attribution { font-size: 12px; color: var(--muted); display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    .cg-attribution a { color: var(--accent); text-decoration: none; font-weight: 600; }
    main { max-width: 1180px; margin: 0 auto; padding: 20px 24px 48px; }
    .tabs { display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
    .tab-btn { background: var(--card); color: var(--muted); border: 1px solid var(--border); border-radius: 8px; padding: 9px 14px; cursor: pointer; font-weight: 600; }
    .tab-btn.active { color: #052e16; background: var(--accent); border-color: var(--accent); }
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
    input[type="text"] { flex: 1; min-width: 280px; background: #070b14; border: 1px solid var(--border); color: var(--text); border-radius: 8px; padding: 10px 12px; font-family: ui-monospace, monospace; font-size: 13px; }
    button.primary { background: var(--blue); color: #082f49; border: none; border-radius: 8px; padding: 10px 16px; font-weight: 700; cursor: pointer; }
    button.secondary { background: #1e293b; color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; font-weight: 600; cursor: pointer; }
    pre, textarea { width: 100%; background: #070b14; color: #cbd5e1; border: 1px solid var(--border); border-radius: 8px; padding: 12px; font-family: ui-monospace, monospace; font-size: 12px; overflow-x: auto; }
    .muted { color: var(--muted); font-size: 13px; }
    svg { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">Gecko<span>Pulse</span> Studio</div>
      <div class="muted">Solana Launchpad Survival, Narrative Rotation &amp; Editorial Media Generator</div>
    </div>
    <div class="row">
      <button id="walletBtn" class="secondary" type="button">Connect Phantom / Solflare</button>
      ${renderAttributionHtml()}
    </div>
  </header>

  <main>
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
              <tr><th>Pool</th><th>Venue</th><th>Price</th><th>Reserve</th><th>24h Vol</th><th>Float %</th><th>Survival</th></tr>
            </thead>
            <tbody id="poolsBody"></tbody>
          </table>
        </div>
        <div style="margin-top:12px;">${renderAttributionHtml()}</div>
      </div>
    </section>

    <section id="tab-narratives" class="panel">
      <div class="card">
        <h2 style="margin-top:0;font-size:17px;">Solana Narrative Rotation</h2>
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
        <h2 style="margin-top:0;font-size:17px;">Generate Research Brief, Embed Chart &amp; X Thread</h2>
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
            <button id="attestMemoBtn" class="secondary" type="button">Preview Solana Memo Attestation</button>
          </div>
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
  </main>

  <script>
    const fmtUsd = (v) => {
      const n = Number(v || 0);
      if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
      if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
      if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
      return "$" + (n >= 1 ? n.toFixed(2) : n.toPrecision(4));
    };

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
      });
    });

    document.getElementById("walletBtn").addEventListener("click", async () => {
      const provider = window.solana || window.solflare;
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
        return '<tr><td><a href="#" class="inspect-mint" data-mint="' + p.baseMint + '" style="color:#38bdf8;">' +
          p.name + '</a></td><td>' + p.survival.venue + '</td><td>' + fmtUsd(p.priceUsd) + '</td><td>' +
          fmtUsd(p.reserveUsd) + '</td><td>' + fmtUsd(p.volume24hUsd) + '</td><td>' + p.survival.liquidityToFdvPct +
          '%</td><td><span class="badge ' + cls + '">' + sc + '/100</span></td></tr>';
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

    let lastBriefData = null;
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

    loadPulse().catch(console.error);
    loadNarratives().catch(console.error);
  </script>
</body>
</html>`;
}
