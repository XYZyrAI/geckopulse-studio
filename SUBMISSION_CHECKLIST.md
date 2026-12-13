# Superteam Earn Submission Checklist — Long Tail: Analytics, Data & Media

- **Listing:** `https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/`
- **Deadline:** **December 15, 2026 (23:59 UTC)**

## Pre-Submission Checklist

- [x] **Zero leaked keys:** `.env.example` has blank placeholders; `COINGECKO_PRO_API_KEY` / `COINGECKO_DEMO_API_KEY` only read server-side.
- [x] **CoinGecko attribution:** Explicit links to `https://www.coingecko.com/en/api` and `https://www.geckoterminal.com` on every UI panel, JSON API response, Markdown brief, and `/embed/chart`.
- [x] **Solana integration:** Base58 32-byte mint validation, 82-byte SPL Mint binary authority decoder (`mintAuthority` / `freezeAuthority`), top-10 holder concentration via `getTokenSupply` + `getTokenLargestAccounts`, Phantom/Solflare connect, Memo attestation payload, and Solana Action (`/api/actions/brief`).
- [x] **README requirements:** Setup steps, `.env.example`, *"How CoinGecko API Is Used"*, *"How Solana Is Used"*, attribution, and 2 PNG screenshots in `assets/`.
- [x] **Tests pass:** `npm test` (7/7 tests passing, 0 skipped).
- [ ] Push `work/superteam-longtail-analytics/` to a public GitHub repository.
- [ ] Record <= 3-minute demo video following `DEMO_SCRIPT.md` and upload to YouTube/Loom/X (publicly viewable).
- [ ] Deploy live instance (e.g., Render/Railway/Fly.io) if sharing a live demo link alongside the GitHub repo.

## Draft Answers for Superteam Earn Submission Form

1. **Public GitHub repository:** `<YOUR_PUBLIC_GITHUB_REPO_URL>`
2. **Demo video (<= 3 min):** `<YOUR_PUBLIC_VIDEO_URL>`
3. **Project name and one-line pitch:** `GeckoPulse Studio — Solana launchpad liquidity survival, narrative rotation analytics, embeddable charts, and automated research briefs powered by CoinGecko API and Solana RPC.`
4. **What role does Coingecko API play in your project?** `CoinGecko API drives all market and DEX telemetry via a server-side caching proxy: /onchain/networks/solana/trending_pools and /new_pools power the Launchpad Liquidity Survival scorer; /coins/markets?category=solana-ecosystem drives the Narrative Rotation index; and /onchain/networks/solana/tokens/{mint}, /pools, and /ohlcv/hour generate hourly SVG charts, Markdown briefs, and X threads.`
5. **How does your project use Solana?** `GeckoPulse Studio inspects Solana Mainnet SPL Mint accounts directly via JSON-RPC (decoding the 82-byte Mint account layout for mintAuthority/freezeAuthority revocations and computing top-10 holder concentration from getTokenSupply + getTokenLargestAccounts), connects Phantom/Solflare wallets, and exposes a Solana Memo attestation payload + Solana Actions (/api/actions/brief) endpoint to anchor brief SHA-256 hashes on-chain.`
6. **Team members' X handles:** `<YOUR_X_HANDLE>`
7. **Any feedback on building with Coingecko API?:** `Having CoinGecko Onchain pools/OHLCV and ecosystem market endpoints aligned cleanly under one API surface makes combining launchpad microstructure with sector-level narrative rotation straightforward.`
