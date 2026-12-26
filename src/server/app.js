/**
 * HTTP API & Web Studio Server for GeckoPulse Studio.
 */

import http from "node:http";
import {
  analyzeNarratives,
  buildNarrativeSvgChart,
  computeLiquiditySurvival,
  generateEditorialBrief,
  normalizeOnchainPools,
  parseOhlcvList,
  summarizeSurvivalCohorts,
} from "../analytics/intelligence.js";
import { COINGECKO_ATTRIBUTION, CoinGeckoClient } from "../proxy/coingeckoClient.js";
import {
  SolanaRpcClient,
  buildBriefMemoPayload,
  isValidSolanaAddress,
} from "../solana/rpcClient.js";
import { createReferralReadinessChecker, loadReferralSettings } from "../solana/referralConfig.js";
import { createAttributionTracker } from "./attribution.js";
import {
  SITE_URL,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderRobotsTxt,
  renderSitemapXml,
} from "../web/aeoAssets.js";
import { renderEmbedChartHtml, renderEmbedUsageHtml, renderStudioHtml } from "../web/studioUi.js";

const SAMPLE_EMBED_MINT = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN";

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

function sendHtml(res, statusCode, html, extraHeaders = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    ...extraHeaders,
  });
  res.end(html);
}

function sendText(res, statusCode, content, contentType, method = "GET") {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=3600",
  });
  res.end(method === "HEAD" ? "" : content);
}

function wantsJsonOnly(req) {
  const accept = String(req?.headers?.accept || req?.headers?.Accept || "");
  return /application\/json/i.test(accept) && !/text\/html/i.test(accept);
}

export function createAppHandler({
  coingecko = new CoinGeckoClient(),
  solanaRpc = new SolanaRpcClient(),
  referralChecker = createReferralReadinessChecker({ settings: loadReferralSettings(process.env) }),
  attribution = createAttributionTracker(),
} = {}) {
  return async function handleRequest(req, res) {
    const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = reqUrl.pathname;

    try {
      if ((req.method === "GET" || req.method === "HEAD") && pathname === "/robots.txt") {
        return sendText(res, 200, renderRobotsTxt(), "text/plain; charset=utf-8", req.method);
      }

      if ((req.method === "GET" || req.method === "HEAD") && pathname === "/llms.txt") {
        return sendText(res, 200, renderLlmsTxt(), "text/markdown; charset=utf-8", req.method);
      }

      if ((req.method === "GET" || req.method === "HEAD") && pathname === "/llms-full.txt") {
        return sendText(res, 200, renderLlmsFullTxt(), "text/markdown; charset=utf-8", req.method);
      }

      if ((req.method === "GET" || req.method === "HEAD") && pathname === "/sitemap.xml") {
        return sendText(res, 200, renderSitemapXml(), "application/xml; charset=utf-8", req.method);
      }

      if (pathname === "/go/coinstats") {
        return attribution.handleAffiliateRedirect(req, res, reqUrl);
      }

      if (pathname === "/api/telemetry/event") {
        return await attribution.handleTelemetryEvent(req, res);
      }

      if (pathname === "/api/telemetry/summary") {
        return attribution.handleTelemetrySummary(req, res);
      }

      if (req.method === "GET" && pathname === "/") {
        return sendHtml(res, 200, renderStudioHtml());
      }

      if (req.method === "GET" && pathname === "/api/health") {
        return sendJson(res, 200, {
          ok: true,
          coingeckoMode: coingecko.mode,
          attribution: COINGECKO_ATTRIBUTION,
        });
      }

      if (req.method === "GET" && pathname === "/api/referral-config") {
        return sendJson(res, 200, await referralChecker.getStatus());
      }

      if (req.method === "GET" && pathname === "/api/pulse") {
        const [trendingRaw, newRaw] = await Promise.all([
          coingecko.getSolanaTrendingPools(),
          coingecko.getSolanaNewPools(),
        ]);
        const seen = new Set();
        const combined = [];
        for (const p of [
          ...normalizeOnchainPools(trendingRaw),
          ...normalizeOnchainPools(newRaw),
        ]) {
          if (seen.has(p.poolAddress)) continue;
          seen.add(p.poolAddress);
          combined.push(p);
        }
        const summary = summarizeSurvivalCohorts(combined);
        return sendJson(res, 200, {
          ...summary,
          attribution: COINGECKO_ATTRIBUTION,
        });
      }

      if (req.method === "GET" && pathname === "/api/narratives") {
        const markets = await coingecko.getSolanaEcosystemMarkets(40);
        const analysis = analyzeNarratives(markets);
        const svgChart = buildNarrativeSvgChart(analysis.sectors);
        return sendJson(res, 200, {
          ...analysis,
          svgChart,
          attribution: COINGECKO_ATTRIBUTION,
        });
      }

      if (req.method === "GET" && (pathname === "/api/token-brief" || pathname === "/embed/chart")) {
        const mint = (reqUrl.searchParams.get("mint") || "").trim();
        if (pathname === "/embed/chart" && !mint) {
          if (wantsJsonOnly(req)) {
            return sendJson(res, 200, {
              ok: true,
              endpoint: "/embed/chart",
              usage: "/embed/chart?mint=<SOLANA_BASE58_MINT>",
              requiredParams: {
                mint: "Valid 32-byte Base58 Solana SPL token mint address",
              },
              example: `/embed/chart?mint=${SAMPLE_EMBED_MINT}`,
              iframeSnippet: `<iframe src="${SITE_URL}/embed/chart?mint=${SAMPLE_EMBED_MINT}" width="720" height="360" style="border:0;border-radius:14px;overflow:hidden;" loading="lazy" title="GeckoPulse Solana OHLCV Chart"></iframe>`,
              homeUrl: `${SITE_URL}/`,
              affiliateFree: true,
              attribution: COINGECKO_ATTRIBUTION,
            });
          }
          return sendHtml(res, 200, renderEmbedUsageHtml());
        }
        if (!isValidSolanaAddress(mint)) {
          return sendJson(res, 400, { error: "Valid Solana Base58 mint address is required." });
        }

        const [tokenRaw, poolsRaw, solanaOnchain] = await Promise.all([
          coingecko.getSolanaToken(mint),
          coingecko.getSolanaTokenPools(mint),
          solanaRpc.inspectTokenOnchain(mint).catch((err) => ({
            mintAddress: mint,
            error: err.message,
          })),
        ]);

        const pools = normalizeOnchainPools(poolsRaw);
        const topPool = pools[0];
        if (!topPool) {
          return sendJson(res, 404, { error: `No Solana DEX pools found for mint ${mint}.` });
        }

        const ohlcvRaw = await coingecko.getPoolOhlcv(topPool.poolAddress, "hour", 24);
        const candles = parseOhlcvList(ohlcvRaw);
        const survival = computeLiquiditySurvival(topPool);
        const tokenAttr = tokenRaw?.data?.attributes || {};
        const brief = generateEditorialBrief({
          tokenSymbol: tokenAttr.symbol || topPool.baseSymbol,
          tokenName: tokenAttr.name || topPool.name,
          mintAddress: mint,
          topPool,
          survival,
          solanaOnchain,
          candles,
        });

        if (pathname === "/embed/chart") {
          return sendHtml(
            res,
            200,
            renderEmbedChartHtml({
              title: brief.headline,
              svgChart: brief.svgChart,
              mintAddress: mint,
            })
          );
        }

        const solanaMemo = buildBriefMemoPayload({
          mintAddress: mint,
          survivalScore: survival.survivalScore,
          briefHashHex: brief.briefHashHex,
        });

        return sendJson(res, 200, {
          mintAddress: mint,
          topPool,
          survival,
          solanaOnchain,
          brief,
          solanaMemo,
          attribution: COINGECKO_ATTRIBUTION,
        });
      }

      if (req.method === "GET" && pathname === "/api/actions/brief") {
        const mint = (reqUrl.searchParams.get("mint") || "").trim();
        if (!isValidSolanaAddress(mint)) {
          return sendJson(res, 400, { error: "Valid Solana Base58 mint address is required." });
        }
        return sendJson(res, 200, {
          title: `GeckoPulse Brief Attestation (${mint.slice(0, 6)}...)`,
          description:
            "Onchain Memo attestation for a Solana token research brief powered by CoinGecko API & GeckoTerminal.",
          label: "Attest Research Brief",
          links: {
            actions: [
              {
                label: "Attest Brief Hash via Solana Memo",
                href: `/api/token-brief?mint=${encodeURIComponent(mint)}`,
              },
            ],
          },
          attribution: COINGECKO_ATTRIBUTION,
        });
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      return sendJson(res, 502, { error: err.message || "Upstream error" });
    }
  };
}

export function createStudioServer(deps = {}) {
  return http.createServer(createAppHandler(deps));
}
