import { createHash } from "node:crypto";
const TRANSFER =
  "ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const TOKENS = {
  bep20: {
    chainId: "0x38",
    address: "55d398326f99059ff775485246999027b3197955",
    decimals: 18,
  },
  erc20: {
    chainId: "0x1",
    address: "dac17f958d2ee523a2206206994597c13d831ec7",
    decimals: 6,
  },
  trc20: { address: "a614f803b6fd780986a42c78ec9c7f77e6ded13c", decimals: 6 },
};
const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const hex = (value: unknown, length?: number): value is string =>
  typeof value === "string" &&
  new RegExp(`^0x[0-9a-fA-F]{${length || "1,64"}}$`).test(value);
export type ChainResult = { status: string; received: string | null };
function received(amount: bigint, decimals: number) {
  const value = amount.toString().padStart(decimals + 1, "0");
  const fraction = value.slice(-decimals).replace(/0+$/, "");
  return value.slice(0, -decimals) + (fraction ? "." + fraction : "");
}
export function tronAddressHex(address: string) {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let n = 0n;
  for (const c of address) {
    const index = alphabet.indexOf(c);
    if (index < 0) throw Error("Invalid TRON address");
    n = n * 58n + BigInt(index);
  }
  let value = n.toString(16);
  if (value.length % 2) value = "0" + value;
  const decoded = Buffer.from(value, "hex");
  const payload = decoded.subarray(0, 21);
  const checksum = createHash("sha256")
    .update(createHash("sha256").update(payload).digest())
    .digest()
    .subarray(0, 4);
  if (
    decoded.length !== 25 ||
    payload[0] !== 0x41 ||
    !checksum.equals(decoded.subarray(21))
  )
    throw Error("Invalid TRON address");
  return payload.subarray(1).toString("hex");
}
async function providerJson(response: Response) {
  if (!response.ok) throw Error("Provider unavailable");
  const reader = response.body?.getReader();
  if (!reader) throw Error("Empty provider response");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > 2000000) {
      await reader.cancel();
      throw Error("Provider response too large");
    }
    chunks.push(part.value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}
function sumTransfers(logs: unknown, token: string, receiver: string) {
  if (!Array.isArray(logs) || logs.length > 4096)
    throw Error("Invalid transfer logs");
  let sum = 0n,
    supported = false;
  for (const raw of logs) {
    const log = object(raw),
      topics = log.topics;
    if (
      !Array.isArray(topics) ||
      topics.length !== 3 ||
      (log.removed !== undefined && log.removed !== false)
    )
      continue;
    const clean = (v: unknown) =>
      typeof v === "string" ? v.toLowerCase().replace(/^0x/, "") : "";
    if (clean(topics[0]) !== TRANSFER || clean(log.address) !== token) continue;
    supported = true;
    if (
      !topics.every((t) => /^[0-9a-f]{64}$/.test(clean(t))) ||
      clean(topics[2]).slice(0, 24) !== "0".repeat(24) ||
      clean(topics[2]).slice(-40) !== receiver
    )
      continue;
    const data = clean(log.data);
    if (!/^[0-9a-f]{64}$/.test(data)) throw Error("Invalid transfer value");
    sum += BigInt("0x" + data);
  }
  return { sum, supported };
}
export async function verifyChainTransfer(options: {
  network: string;
  txid: string;
  receiver: string;
  expectedCents: number;
  rpcUrl?: string;
  tronKey?: string;
  transport?: typeof fetch;
}): Promise<ChainResult> {
  const { network, receiver, expectedCents } = options,
    transport = options.transport || fetch;
  if (!Number.isSafeInteger(expectedCents) || expectedCents <= 0)
    throw Error("Invalid server amount");
  if (network !== "bep20" && network !== "erc20" && network !== "trc20")
    throw Error("Unsupported network");
  const token = TOKENS[network];
  let logs: unknown, receiverHex: string;
  if (network === "trc20") {
    if (!/^[a-f0-9]{64}$/i.test(options.txid))
      throw Error("Invalid transaction ID");
    receiverHex = tronAddressHex(receiver);
    const response = await transport(
      "https://api.trongrid.io/walletsolidity/gettransactioninfobyid",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(options.tronKey ? { "TRON-PRO-API-KEY": options.tronKey } : {}),
        },
        body: JSON.stringify({ value: options.txid }),
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      },
    );
    const receipt = object(await providerJson(response));
    if (!receipt.id) return { status: "not_found", received: null };
    if (
      typeof receipt.id !== "string" ||
      receipt.id.toLowerCase() !== options.txid.toLowerCase()
    )
      throw Error("Wrong receipt");
    if (object(receipt.receipt).result !== "SUCCESS")
      return { status: "failed", received: null };
    if (!Number.isSafeInteger(receipt.blockNumber))
      throw Error("Invalid solidified receipt");
    logs = receipt.log;
  } else {
    if (!hex(options.txid, 64) || !/^0x[0-9a-fA-F]{40}$/.test(receiver))
      throw Error("Invalid EVM reference");
    receiverHex = receiver.slice(2).toLowerCase();
    const endpoint =
      options.rpcUrl ||
      (network === "bep20" ? "https://bsc-dataseed-public.bnbchain.org" : "");
    const parsed = new URL(endpoint);
    if (parsed.protocol !== "https:") throw Error("HTTPS RPC required");
    let requestId = 0;
    async function rpc(method: string, params: unknown[]) {
      const id = ++requestId;
      const response = await transport(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      });
      const body = object(await providerJson(response));
      if (body.error || body.id !== id || !("result" in body))
        throw Error("RPC unavailable");
      return body.result;
    }
    const chain = await rpc("eth_chainId", []);
    if (!("chainId" in token) || chain !== token.chainId)
      throw Error("Wrong RPC chain");
    const raw = await rpc("eth_getTransactionReceipt", [options.txid]);
    if (raw === null) return { status: "not_found", received: null };
    const receipt = object(raw);
    if (
      typeof receipt.transactionHash !== "string" ||
      receipt.transactionHash.toLowerCase() !== options.txid.toLowerCase()
    )
      throw Error("Wrong receipt");
    if (receipt.status === "0x0") return { status: "failed", received: null };
    if (
      receipt.status !== "0x1" ||
      !hex(receipt.blockNumber) ||
      !hex(receipt.blockHash, 64)
    )
      throw Error("Invalid receipt");
    const final = object(
      await rpc("eth_getBlockByNumber", ["finalized", false]),
    );
    if (!hex(final.number)) throw Error("Finality unavailable");
    if (BigInt(receipt.blockNumber) > BigInt(final.number))
      return { status: "pending", received: null };
    const block = object(
      await rpc("eth_getBlockByNumber", [receipt.blockNumber, false]),
    );
    if (
      typeof block.hash !== "string" ||
      block.hash.toLowerCase() !== receipt.blockHash.toLowerCase() ||
      block.number !== receipt.blockNumber
    )
      throw Error("Noncanonical receipt");
    logs = receipt.logs;
  }
  const { sum, supported } = sumTransfers(logs, token.address, receiverHex);
  if (!supported) return { status: "token_mismatch", received: null };
  if (sum === 0n) return { status: "recipient_mismatch", received: "0" };
  const expected = BigInt(expectedCents) * 10n ** BigInt(token.decimals - 2);
  return {
    status: sum === expected ? "matched" : "amount_mismatch",
    received: received(sum, token.decimals),
  };
}
