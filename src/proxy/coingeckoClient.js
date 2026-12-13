/**
 * Server-side CoinGecko Pro / Demo / Public + GeckoTerminal API client with TTL cache.
 * Keys (`COINGECKO_PRO_API_KEY` / `COINGECKO_DEMO_API_KEY`) stay strictly server-side.
 */

export const COINGECKO_ATTRIBUTION = Object.freeze({
  text: "Powered by CoinGecko API & GeckoTerminal",
  coingeckoApiUrl: "https://www.coingecko.com/en/api",
  geckoTerminalUrl: "https://www.geckoterminal.com",
});

export class CoinGeckoClient {
  constructor({
    proApiKey = process.env.COINGECKO_PRO_API_KEY || "",
    demoApiKey = process.env.COINGECKO_DEMO_API_KEY || "",
    cacheTtlMs = Number(process.env.CACHE_TTL_MS || 45_000),
    fetchImpl = globalThis.fetch,
  } = {}) {
    this.proApiKey = proApiKey.trim();
    this.demoApiKey = demoApiKey.trim();
    this.cacheTtlMs = cacheTtlMs;
    this.fetchImpl = fetchImpl;
    this._cache = new Map();
  }

  get mode() {
    if (this.proApiKey) return "pro";
    if (this.demoApiKey) return "demo";
    return "public";
  }

  _buildRequest(path, { onchain = false } = {}) {
    if (this.proApiKey) {
      return {
        url: `https://pro-api.coingecko.com/api/v3${path}`,
        headers: {
          Accept: "application/json",
          "x-cg-pro-api-key": this.proApiKey,
        },
      };
    }
    if (onchain) {
      // GeckoTerminal public API mirrors CoinGecko Onchain `/onchain/*` endpoints without a key.
      const gtPath = path.replace(/^\/onchain/, "");
      return {
        url: `https://api.geckoterminal.com/api/v2${gtPath}`,
        headers: { Accept: "application/json;version=20230302" },
      };
    }
    const headers = { Accept: "application/json" };
    if (this.demoApiKey) {
      headers["x-cg-demo-api-key"] = this.demoApiKey;
    }
    return {
      url: `https://api.coingecko.com/api/v3${path}`,
      headers,
    };
  }

  async _getJson(path, { onchain = false } = {}) {
    const cacheKey = `${this.mode}:${onchain ? "oc" : "cg"}:${path}`;
    const now = Date.now();
    const cached = this._cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    const { url, headers } = this._buildRequest(path, { onchain });
    const resp = await this.fetchImpl(url, { headers });
    if (!resp.ok) {
      const body = await resp.text().catch(() => "");
      throw new Error(`CoinGecko API ${resp.status} for ${path}: ${body.slice(0, 200)}`);
    }
    const value = await resp.json();
    this._cache.set(cacheKey, { value, expiresAt: now + this.cacheTtlMs });
    return value;
  }

  async getSolanaTrendingPools() {
    return this._getJson("/onchain/networks/solana/trending_pools?include=base_token,dex", {
      onchain: true,
    });
  }

  async getSolanaNewPools() {
    return this._getJson("/onchain/networks/solana/new_pools?include=base_token,dex", {
      onchain: true,
    });
  }

  async getSolanaToken(mintAddress) {
    return this._getJson(
      `/onchain/networks/solana/tokens/${encodeURIComponent(mintAddress)}?include=top_pools`,
      { onchain: true }
    );
  }

  async getSolanaTokenPools(mintAddress) {
    return this._getJson(
      `/onchain/networks/solana/tokens/${encodeURIComponent(mintAddress)}/pools?page=1`,
      { onchain: true }
    );
  }

  async getPoolOhlcv(poolAddress, timeframe = "hour", limit = 24) {
    return this._getJson(
      `/onchain/networks/solana/pools/${encodeURIComponent(poolAddress)}/ohlcv/${encodeURIComponent(timeframe)}?limit=${Number(limit)}`,
      { onchain: true }
    );
  }

  async getSolanaEcosystemMarkets(perPage = 40) {
    return this._getJson(
      `/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=${Number(perPage)}&page=1&sparkline=false&price_change_percentage=24h,7d`,
      { onchain: false }
    );
  }
}
