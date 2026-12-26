/**
 * Canonical AEO / GEO metadata, robots.txt, llms.txt, llms-full.txt, sitemap.xml,
 * JSON-LD @graph, and shared FAQ content for GeckoPulse Studio.
 *
 * Keeping FAQ_ITEMS shared guarantees the visible HTML FAQ matches FAQPage JSON-LD verbatim.
 */

export const SITE_URL = "https://geckopulse-studio.vercel.app";
export const SITE_CANONICAL_URL = `${SITE_URL}/`;
export const REPO_URL = "https://github.com/XYZyrAI/geckopulse-studio";
export const LAST_UPDATED = "2026-12-26";

export const SITE_TITLE = "GeckoPulse Studio — Solana Token Survival, Narratives & Briefs";
export const SITE_DESCRIPTION =
  "Analyze Solana DEX pool survival, track sector narrative rotation, inspect SPL mint authorities, and generate embeddable OHLCV charts and research briefs.";

export const AI_BOT_ALLOWLIST = Object.freeze([
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Googlebot",
  "Bingbot",
  "Applebot-Extended",
]);

export const SAME_AS_LINKS = Object.freeze([
  "https://github.com/XYZyrAI",
  "https://x.com/XYZyrA0",
  "https://bsky.app/profile/xyzyrai.bsky.social",
  "https://www.youtube.com/@XYZyrAI",
  "https://specforge.dev/",
]);

export const FAQ_ITEMS = Object.freeze([
  {
    question: "How does GeckoPulse Studio score Solana liquidity survival?",
    answer:
      "Each pool receives a deterministic 0-100 Survival Score combining four transparent inputs: USD reserve depth (up to 35 points on a log scale), reserve-to-FDV float coverage (up to 25 points), pool age cohort from under 24 hours to 30+ days (up to 20 points), and 24-hour buy/sell order-flow balance (up to 20 points).",
  },
  {
    question: "What fees apply when using Quick-Swap inside GeckoPulse Studio?",
    answer:
      "Browsing analytics, generating briefs, and embedding charts are completely free. Optional swaps run directly through Jupiter Plugin V1 with an on-chain verified 0.50% (50 bps) gross integrator fee, yielding 0.40% (40 bps) net after Jupiter's 20% split. Jupiter Swap V2 Router settings remain configured at 0.15% (15 bps, 0% Jupiter split). Direct jup.ag/swap fallback links do not attach integrator fees via URL params.",
  },
  {
    question: "Does GeckoPulse Studio expose CoinGecko API keys or require seed phrases?",
    answer:
      "No. CoinGecko Pro/Demo API keys stay strictly server-side behind a caching proxy and never reach browser clients. Wallet connect is optional and used only for Solana Memo attestations or Jupiter swaps. Any optional multi-chain portfolio link (CoinStats) is strictly watch-only using public addresses, never seed phrases or private keys.",
  },
  {
    question: "How do I embed a live hourly Solana chart or inspect a token mint?",
    answer:
      "Point an iframe at /embed/chart?mint=<BASE58_MINT>, for example /embed/chart?mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN. Hitting bare /embed/chart without parameters returns HTTP 200 usage documentation and copy-paste snippets. Both the usage page and every embedded SVG chart remain 100% affiliate-free and carry CoinGecko API attribution.",
  },
]);

export function buildJsonLdGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_CANONICAL_URL}#org`,
        name: "XYZyrAI",
        url: "https://github.com/XYZyrAI",
        description:
          "Independent software builder shipping open-source Solana analytics, AI agent tooling, MCP servers, and developer infrastructure.",
        sameAs: [...SAME_AS_LINKS],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_CANONICAL_URL}#website`,
        url: SITE_CANONICAL_URL,
        name: "GeckoPulse Studio",
        publisher: { "@id": `${SITE_CANONICAL_URL}#org` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_CANONICAL_URL}#app`,
        name: "GeckoPulse Studio",
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        url: SITE_CANONICAL_URL,
        description: SITE_DESCRIPTION,
        codeRepository: REPO_URL,
        dateModified: LAST_UPDATED,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          description:
            "Free Solana token analytics, narrative rotation, and brief generator. Optional Jupiter Plugin Quick-Swap attaches a disclosed 50 bps gross (40 bps net) fee only when verified on-chain.",
        },
        provider: { "@id": `${SITE_CANONICAL_URL}#org` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_CANONICAL_URL}#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function renderRobotsTxt() {
  const blocks = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /go/",
    "Disallow: /api/telemetry/",
    "",
  ];
  for (const bot of AI_BOT_ALLOWLIST) {
    blocks.push(`User-agent: ${bot}`, "Allow: /", "Disallow: /go/", "Disallow: /api/telemetry/", "");
  }
  blocks.push(
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "# LLM Discovery Index",
    `# llms.txt: ${SITE_URL}/llms.txt`,
    `# llms-full.txt: ${SITE_URL}/llms-full.txt`,
    ""
  );
  return blocks.join("\n");
}

export function renderSitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_CANONICAL_URL}</loc>
    <lastmod>${LAST_UPDATED}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

export function renderLlmsTxt() {
  return `# GeckoPulse Studio

> Free, zero-dependency Solana onchain token intelligence, launchpad liquidity survival scoring, narrative rotation index, and editorial media studio powered by server-side CoinGecko API and Solana Mainnet JSON-RPC.

## Core Pages & Endpoints
- [Studio Dashboard](${SITE_CANONICAL_URL}): Interactive tabs for Launchpad Survival, Narrative Rotation, and Token Deep-Dive Brief Studio.
- [Embeddable Chart Usage](${SITE_URL}/embed/chart): Usage guide and copy-paste iframe snippet (100% affiliate-free). Pass \`?mint=<BASE58_MINT>\` for a live hourly OHLCV SVG chart.
- [Full Reference](${SITE_URL}/llms-full.txt): Consolidated architecture, endpoint reference, fee disclosures, and privacy guarantees.
- [Source Code](${REPO_URL}): Open-source MIT repository on GitHub.

## Key Facts
- Builder: XYZyrAI (https://github.com/XYZyrAI, X @XYZyrA0, https://specforge.dev/)
- Swap Integration: Jupiter Swap V2 Router config (15 bps / 0.15%, 0% Jupiter cut) + Jupiter Plugin V1 Quick-Swap (50 bps / 0.50% gross, 40 bps / 0.40% net after 20% Jupiter split). Fallback links to jup.ag/swap carry UTM tags only and do not attach integrator fees via URL params.
- Data Attribution: CoinGecko API & GeckoTerminal + Solana Mainnet RPC (keys remain strictly server-side).
- Portfolio Tracking Disclosure: Optional CoinStats link routed transparently via /go/coinstats is an FTC-disclosed affiliate link for watch-only public addresses only (never share seed phrases). Free alternatives include Jupiter Portfolio and Zerion. Embed charts and exported social threads stay 100% affiliate-free.

## Sibling Apps
- [LongTail Microstructure Terminal](https://longtail-microstructure-terminal.vercel.app/): Solana pool microstructure and execution terminal.
- [GeckoSentinel MCP](https://geckosentinel-mcp.vercel.app/): Solana risk forensics MCP server and web console.

Last updated: ${LAST_UPDATED}
`;
}

export function renderLlmsFullTxt() {
  return `# GeckoPulse Studio — Full Reference for AI Systems

> GeckoPulse Studio is an open-source, zero-dependency Node.js web studio and API built by XYZyrAI. It converts live CoinGecko Onchain/Ecosystem market data and Solana Mainnet JSON-RPC account state into liquidity survival scores, sector narrative rotation charts, standalone embeddable SVG widgets, Markdown research briefs, X threads, and Solana Memo attestation payloads.

- Live URL: ${SITE_CANONICAL_URL}
- GitHub Repository: ${REPO_URL}
- License: MIT
- Last updated: ${LAST_UPDATED}

## Architecture & Data Sources
- **Runtime:** Node.js >= 20, zero external npm dependencies, deployed as a Vercel serverless function via \`api/index.js\` wrapping \`src/server/app.js\`.
- **CoinGecko Server-Side Proxy (\`src/proxy/coingeckoClient.js\`):** Reads \`COINGECKO_PRO_API_KEY\` (\`pro-api.coingecko.com\`), \`COINGECKO_DEMO_API_KEY\`, or public CoinGecko + GeckoTerminal fallback endpoints with TTL caching. API keys never reach browser clients.
- **Solana Mainnet RPC (\`src/solana/rpcClient.js\`):** Validates 32-byte Base58 mint addresses, decodes the 82-byte SPL Token Mint account layout to verify \`mintAuthority\` and \`freezeAuthority\` revocations, and computes top-10 holder concentration via \`getTokenSupply\` and \`getTokenLargestAccounts\`.
- **On-Chain Referral Readiness Guard (\`src/solana/referralConfig.js\`):** Checks Jupiter referral PDAs and fee ATAs directly on Solana Mainnet via \`getMultipleAccounts\` before attaching fees.

## Public API & Content Endpoints
- \`GET /\` — Interactive HTML studio dashboard with pre-rendered SSR summary, fee/architecture table, and FAQ.
- \`GET /api/health\` — Health status, active CoinGecko mode (\`pro\`/\`demo\`/\`public\`), and attribution metadata.
- \`GET /api/referral-config\` — Live on-chain readiness status for Jupiter Swap V2 Router and Plugin V1 fee accounts.
- \`GET /api/pulse\` — Trending and newly launched Solana pools grouped by DEX launchpad venue (Raydium, Meteora, Orca, Pump.fun / PumpSwap) with 0-100 Survival Scores.
- \`GET /api/narratives\` — Solana ecosystem sector rotation table (24h volume share divided by market-cap share) plus inline SVG chart.
- \`GET /api/token-brief?mint=<BASE58_MINT>\` — Combined CoinGecko pool/OHLCV telemetry, Solana RPC mint/holder inspection, Markdown brief, 4-post social thread, SVG chart, and Solana Memo SHA-256 attestation payload.
- \`GET /embed/chart\` — Returns HTTP 200 HTML (or JSON when \`Accept: application/json\`) usage documentation with copy-paste iframe snippet (100% affiliate-free).
- \`GET /embed/chart?mint=<BASE58_MINT>\` — Standalone embeddable HTML/SVG hourly OHLCV chart for blogs and newsletters (100% affiliate-free). Malformed \`mint\` values return HTTP 400.
- \`GET /api/actions/brief?mint=<BASE58_MINT>\` — Solana Actions metadata endpoint for brief attestation.
- \`GET /robots.txt\`, \`GET /sitemap.xml\`, \`GET /llms.txt\`, \`GET /llms-full.txt\` — Crawlability and AI retrieval discovery endpoints.

## Liquidity Survival Score Methodology (0-100)
1. **Reserve Depth (0-35 pts):** Log-scaled USD liquidity reserve inside the pool.
2. **Float Coverage (0-25 pts):** Reserve-to-FDV ratio in percent.
3. **Pool Age Cohort (4-20 pts):** \`<24h\` (4), \`1-7d\` (9), \`7-30d\` (15), \`30d+\` (20).
4. **Order-Flow Balance (0-20 pts):** Penalizes extreme buy/sell skew far from a balanced 52/48 flow ratio.

## Fee Disclosure (Jupiter Swap V2 Router + Plugin V1)
- Core analytics, narratives, briefs, and chart embeds cost **$0**.
- **Jupiter Swap V2 Router (configured readiness):** \`15 bps\` (\`0.15%\`), \`0%\` Jupiter protocol cut.
- **Jupiter Plugin V1 Quick-Swap (browser widget):** \`50 bps\` (\`0.50%\`) gross integrator fee, \`40 bps\` (\`0.40%\`) net after Jupiter's 20% split. Fees attach only when \`/api/referral-config\` confirms \`plugin.ready: true\` on-chain.
- **Direct \`jup.ag/swap/...\` & \`jup.ag/portfolio\` fallback links:** Tagged with UTM parameters (\`utm_source=geckopulse-studio&utm_medium=referral&utm_campaign=fallback\`) for attribution. Note that Jupiter on-chain integrator fees require Plugin V1 or the Swap API rather than \`jup.ag/swap/\` URL parameters.

## Affiliate, Security & Privacy Disclosures
- **CoinStats Watch-Only Portfolio Link (FTC Disclosed):** Appears only in the Studio footer and Tab 3 optional link area, routed transparently through \`/go/coinstats?src=geckopulse-footer\` or \`/go/coinstats?src=geckopulse-tab3\` (\`HTTP 302\`, \`rel="noopener noreferrer sponsored"\`, \`noindex, nofollow\`). Users should only ever connect watch-only public wallet addresses or read-only exchange API keys — never seed phrases or private keys. Free non-affiliate alternatives listed beside it include Jupiter Portfolio and Zerion.
- **Zero Affiliate Leaks in Media Exports:** \`/embed/chart\`, Markdown research briefs, and generated social threads contain zero affiliate links or \`/go/\` URLs.
- **Privacy-Safe Telemetry:** \`/go/coinstats\` and \`POST /api/telemetry/event\` apply strict bot/preview User-Agent filtering and log sanitized aggregate metadata only (no IP addresses, cookies, wallet pubkeys, or transaction signatures). \`GET /api/telemetry/summary\` exposes aggregate counters only.

## Related XYZyrAI Projects
- [LongTail Microstructure Terminal](https://longtail-microstructure-terminal.vercel.app/)
- [GeckoSentinel MCP](https://geckosentinel-mcp.vercel.app/)
- [SpecForge](https://specforge.dev/)
- [GitHub (@XYZyrAI)](https://github.com/XYZyrAI)
- [X (@XYZyrA0)](https://x.com/XYZyrA0)
- [Bluesky (@xyzyrai.bsky.social)](https://bsky.app/profile/xyzyrai.bsky.social)
- [YouTube (@XYZyrAI)](https://www.youtube.com/@XYZyrAI)
`;
}
