# GeckoPulse Studio — Solana Token Intelligence, Narrative Rotation & Media Generator

> Superteam Earn × CoinGecko Long Tail Hackathon — **Analytics, Data & Media** track.
>
> **Live Demo:** https://geckopulse-studio.vercel.app

GeckoPulse Studio turns raw CoinGecko market/onchain data and Solana Mainnet RPC state into shareable intelligence: launchpad liquidity survival cohorts, Solana sector narrative rotation charts, embeddable SVG widgets, and publication-ready Markdown research briefs + X threads with cryptographic Solana Memo brief attestations.

## Screenshots

![Launchpad & Liquidity Survival](./assets/pulse-survival.png)

![Token Deep-Dive & Brief Studio](./assets/brief-studio.png)

![Solana Narrative Rotation Index](./assets/narrative-rotation.png)

![Embeddable Hourly OHLCV SVG Widget](./assets/embed-chart.png)

## How CoinGecko API Is Used

All CoinGecko requests run strictly server-side through `src/proxy/coingeckoClient.js` with TTL caching (zero API keys ever reach browser clients):

- **`/onchain/networks/solana/trending_pools` & `/new_pools`**: Feeds the Launchpad & Liquidity Survival tracker (`src/analytics/intelligence.js`), scoring pools by reserve depth, reserve-to-FDV float coverage, 24h turnover, buy/sell order-flow balance, and pool age across Raydium, Meteora, Orca, and Pump.fun/PumpSwap.
- **`/coins/markets?vs_currency=usd&category=solana-ecosystem`**: Powers the Solana Narrative Rotation index (`AI & Agents`, `DePIN & Infra`, `DeFi & LST`, `Payments & Stable`, `Meme & Culture`), comparing 24h volume share vs. market cap share.
- **`/onchain/networks/solana/tokens/{mint}` & `/pools` & `/ohlcv/hour`**: Generates token-level hourly price/volume SVG charts (`/embed/chart?mint=...`), Markdown briefs, and 4-post X threads.

Supports `COINGECKO_PRO_API_KEY` (`pro-api.coingecko.com`), `COINGECKO_DEMO_API_KEY`, or key-free CoinGecko/GeckoTerminal public fallback.

## How Solana Is Used

- **Solana Mainnet JSON-RPC Token Inspection (`src/solana/rpcClient.js`)**: Validates 32-byte Base58 mint addresses (`isValidSolanaAddress`), decodes the raw 82-byte SPL Token Mint layout (`parseSplMintAccountData`) to verify whether `mintAuthority` and `freezeAuthority` are revoked, and computes top-10 holder concentration from `getTokenSupply` + `getTokenLargestAccounts`.
- **Wallet Connect & Solana Memo / Actions Attestation (`src/web/studioUi.js`, `/api/actions/brief`)**: Connects Phantom/Solflare wallets and formats a canonical `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` payload (`GeckoPulse|mint=...|survival=...|sha256=...`) plus a Solana Actions metadata endpoint so authors can anchor a research brief's SHA-256 digest on-chain.

## Attribution

Data powered by [CoinGecko API](https://www.coingecko.com/en/api) & [GeckoTerminal](https://www.geckoterminal.com) + Solana Mainnet RPC. Every dashboard panel, JSON payload, Markdown brief, and embeddable chart displays explicit CoinGecko attribution.

## Setup & Usage

Requires **Node.js 20+**. Zero external npm dependencies required.

```bash
cp .env.example .env
# Optional: add COINGECKO_PRO_API_KEY or COINGECKO_DEMO_API_KEY in .env

# Run unit and integration tests (offline)
npm test

# Start the studio server (http://127.0.0.1:3080)
npm start
```

### API Endpoints

- `GET /` — Interactive GeckoPulse Studio dashboard
- `GET /api/health` — Server status & CoinGecko key mode
- `GET /api/pulse` — Trending/new Solana pools + venue survival cohorts
- `GET /api/narratives` — Solana narrative rotation table + SVG chart
- `GET /api/token-brief?mint=<MINT>` — Combined CoinGecko + Solana RPC brief, X thread, SVG chart & Memo payload
- `GET /embed/chart?mint=<MINT>` — Standalone embeddable HTML/SVG chart for blogs & newsletters
- `GET /api/actions/brief?mint=<MINT>` — Solana Actions metadata endpoint

## Optional: Multi-Chain Portfolio Tracking

*Disclosure: The CoinStats link below is an affiliate link. Upgrading to a paid CoinStats plan through it may earn XYZyrAI a commission at no extra cost to you. This app works identically without it.*

For tracking holdings across Solana, EVM chains, and centralized exchanges, only ever use **watch-only public wallet addresses or read-only exchange API keys** — never import seed phrases or private keys into any tracker.

- **CoinStats** (multi-chain + read-only CEX API tracking, free tier available): [Open CoinStats](https://coinstats.app/r/partner/?utm_source=CoinStatsAffiliate&utm_medium=aff&utm_campaign=inf&utm_id=CoinStatsAffiliate&fpr=xyzyrai-35ccf9) *(affiliate link)*
- **Free Solana-only alternative:** [Jupiter Portfolio](https://jup.ag/portfolio)
- **Free unlimited watch-only SOL + EVM alternative:** [Zerion](https://app.zerion.io/)
