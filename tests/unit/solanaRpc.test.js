import test from "node:test";
import assert from "node:assert/strict";
import {
  SolanaRpcClient,
  buildBriefMemoPayload,
  decodeBase58,
  encodeBase58,
  isValidSolanaAddress,
  parseSplMintAccountData,
} from "../../src/solana/rpcClient.js";

const JUP_MINT = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN";

test("Solana Base58 roundtrip and 32-byte mint validation", () => {
  assert.equal(isValidSolanaAddress(JUP_MINT), true);
  assert.equal(isValidSolanaAddress("0x1234"), false);
  assert.equal(isValidSolanaAddress("invalid-0OIl"), false);

  const raw = decodeBase58(JUP_MINT);
  assert.equal(raw.length, 32);
  assert.equal(encodeBase58(raw), JUP_MINT);
});

test("parseSplMintAccountData decodes supply, decimals, and revoked authorities", () => {
  const buf = Buffer.alloc(82, 0);
  buf.writeUInt32LE(0, 0); // mintAuthority = None (revoked)
  buf.writeBigUInt64LE(1_000_000_000_000n, 36); // supply
  buf.writeUInt8(6, 44); // decimals
  buf.writeUInt8(1, 45); // isInitialized
  buf.writeUInt32LE(1, 46); // freezeAuthority = Some
  Buffer.from(decodeBase58(JUP_MINT)).copy(buf, 50);

  const parsed = parseSplMintAccountData(buf.toString("base64"));
  assert.equal(parsed.mintAuthorityRevoked, true);
  assert.equal(parsed.mintAuthority, null);
  assert.equal(parsed.freezeAuthorityRevoked, false);
  assert.equal(parsed.freezeAuthority, JUP_MINT);
  assert.equal(parsed.decimals, 6);
  assert.equal(parsed.supplyRaw, "1000000000000");
});

test("SolanaRpcClient aggregates supply, top-10 holder share, and Memo payload", async () => {
  const buf = Buffer.alloc(82, 0);
  buf.writeUInt32LE(0, 0);
  buf.writeBigUInt64LE(100_000_000n, 36);
  buf.writeUInt8(6, 44);
  buf.writeUInt8(1, 45);
  buf.writeUInt32LE(0, 46);

  const fakeFetch = async (_url, opts) => {
    const body = JSON.parse(opts.body);
    if (body.method === "getTokenSupply") {
      return { ok: true, json: async () => ({ result: { value: { uiAmount: 1000, decimals: 6 } } }) };
    }
    if (body.method === "getTokenLargestAccounts") {
      return {
        ok: true,
        json: async () => ({
          result: {
            value: [
              { address: "Holder1111111111111111111111111111111111111", uiAmount: 250 },
              { address: "Holder2222222222222222222222222222222222222", uiAmount: 150 },
            ],
          },
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        result: {
          value: {
            owner: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
            data: [buf.toString("base64"), "base64"],
          },
        },
      }),
    };
  };

  const client = new SolanaRpcClient({ fetchImpl: fakeFetch });
  const info = await client.inspectTokenOnchain(JUP_MINT);
  assert.equal(info.top10ConcentrationPct, 40);
  assert.equal(info.mintAuthorityRevoked, true);
  assert.equal(info.freezeAuthorityRevoked, true);

  const memo = buildBriefMemoPayload({
    mintAddress: JUP_MINT,
    survivalScore: 84,
    briefHashHex: "abcdef1234567890fedcba0987654321",
  });
  assert.ok(memo.memo.includes("GeckoPulse|mint=JUP"));
  assert.ok(memo.memoBytes < 200);
});
