import { products } from "@/lib/catalog";
import { configuredWallets } from "@/lib/direct-payments.mjs";
import { verifyChainTransfer } from "@/lib/chain-verification";
import { OrderError, validateOrder } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  readBody,
  rateKey,
  responseHeaders,
  errorResponse,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
async function limit(request: Request) {
  const now = Date.now(),
    key = "chain:" + rateKey(request);
  for (let i = 0; i < 6; i++) {
    const { state, version } = await repository.read();
    for (const [id, bucket] of Object.entries(state.limits))
      if (bucket.until <= now) delete state.limits[id];
    for (const [id, max] of [
      [key, 20],
      ["chain:global", 100],
    ] as const) {
      const bucket = state.limits[id] || { count: 0, until: now + 60000 };
      if (bucket.count >= max)
        throw new OrderError(
          429,
          "Too many checks. Please wait a minute and try again.",
        );
      state.limits[id] = { ...bucket, count: bucket.count + 1 };
    }
    if (await repository.write(state, version)) return;
  }
  throw new OrderError(503, "Payment checking is busy. Try again later.");
}
export async function POST(request: Request) {
  try {
    const input = await readBody(request);
    if (
      !input ||
      typeof input !== "object" ||
      !("network" in input) ||
      !("txid" in input) ||
      !("lines" in input) ||
      typeof input.network !== "string" ||
      typeof input.txid !== "string"
    )
      throw new OrderError(
        400,
        "Choose a network and enter a transaction hash.",
      );
    const { network } = input,
      txid = input.txid.trim();
    if (
      !["bep20", "erc20", "trc20"].includes(network) ||
      !(network === "trc20" ? /^[a-f0-9]{64}$/i : /^0x[a-f0-9]{64}$/i).test(
        txid,
      )
    )
      throw new OrderError(
        400,
        "The transaction hash format does not match this network.",
      );
    const wallet = configuredWallets().find((w) => w.id === network);
    if (!wallet)
      throw new OrderError(
        409,
        "No confirmed receiving wallet is configured for this network.",
      );
    const { subtotalCents } = validateOrder(
      {
        customer: {
          name: "Transfer verification",
          email: "verification@cloudvaultly.invalid",
        },
        lines: input.lines,
      },
      products,
    );
    await limit(request);
    let result;
    try {
      result = await verifyChainTransfer({
        network,
        txid,
        receiver: wallet.address,
        expectedCents: subtotalCents,
        rpcUrl:
          network === "erc20"
            ? process.env.ETHEREUM_RPC_URL
            : process.env.BSC_RPC_URL,
        tronKey: process.env.TRON_API_KEY,
      });
    } catch {
      throw new OrderError(
        503,
        "Blockchain checking is temporarily unavailable. No payment has been verified.",
      );
    }
    return Response.json(
      {
        ...result,
        network,
        txid: txid.toLowerCase(),
        receiver: wallet.address,
        expectedCents: subtotalCents,
        checkedAt: new Date().toISOString(),
        orderConfirmed: false,
      },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
