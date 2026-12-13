# GeckoPulse Studio — <= 3-Minute Demo Video Script

Target duration: **2:30 – 2:45** (under the 3-minute hackathon limit).

---

## [0:00 – 0:25] Hook & Problem
- **Visual:** Show `http://127.0.0.1:3080` landing on **1. Launchpad & Liquidity Survival**.
- **Narration:** "Most crypto dashboards dump raw price tables without telling you whether a Solana token's liquidity will survive a week. GeckoPulse Studio combines CoinGecko's Onchain and Ecosystem APIs with Solana Mainnet RPC state to produce shareable research briefs, embeddable charts, and narrative rotation stories."

## [0:25 – 0:55] Launchpad & Liquidity Survival Cohorts
- **Visual:** Scroll through the Venue Cohorts cards (`Raydium`, `Meteora`, `Pump.fun / PumpSwap`) and the live Solana pools table, pointing out Survival Score (`0–100`), Float %, and CoinGecko API attribution.
- **Narration:** "Tab 1 pulls Solana trending and new pools through our server-side CoinGecko proxy—keeping API keys off the client—and scores each pool across reserve depth, reserve-to-FDV float coverage, turnover, order-flow balance, and pool age."

## [0:55 – 1:30] Solana Narrative Rotation
- **Visual:** Click **2. Narrative Rotation**; show the SVG Rotation Index bar chart and sector breakdown (`AI & Agents`, `DePIN & Infra`, `DeFi & LST`, `Payments & Stable`, `Meme & Culture`).
- **Narration:** "Tab 2 aggregates Solana ecosystem category markets from CoinGecko and computes a Rotation Index—24-hour volume share divided by market-cap share—so analysts immediately see which Solana sector is absorbing trading attention."

## [1:30 – 2:20] Token Deep-Dive, Editorial Brief, Embed Chart & Solana Integration
- **Visual:** Click **3. Token Deep-Dive & Brief Studio**, click **JUP** (or paste a Solana mint), click **Generate Brief**. Show:
  1. Auto-generated headline, hourly OHLCV SVG chart, and CoinGecko attribution.
  2. Click **Open Standalone Embeddable Chart** (`/embed/chart?mint=...`).
  3. Show the **Markdown Research Brief** (pointing out Solana RPC `Mint Authority: Revoked`, `Freeze Authority: Revoked`, and `Top-10 Holder Share`) + **X Thread** + **Preview Solana Memo Attestation** (`MemoSq4...`).
- **Narration:** "In Tab 3, entering any Solana mint triggers both CoinGecko Onchain OHLCV queries and live Solana Mainnet RPC inspection—decoding the 82-byte SPL Mint account for mint and freeze authorities and computing top-10 holder concentration. It outputs a ready-to-publish Markdown brief, a 4-post X thread, a standalone `/embed/chart` widget for newsletters, and a Solana Memo hash attestation."

## [2:20 – 2:40] Tests & Close
- **Visual:** Terminal running `npm test` (`7/7` passing).
- **Narration:** "Everything runs locally with zero external dependencies and passes our full unit and integration suite. Links to the GitHub repo and setup guide are in the description."
