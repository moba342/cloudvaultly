import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const source = stripTypeScriptTypes(
  await readFile(
    new URL("../lib/chain-verification.ts", import.meta.url),
    "utf8",
  ),
  { mode: "transform" },
);
const { verifyChainTransfer, tronAddressHex } = await import(
  "data:text/javascript;base64," + Buffer.from(source).toString("base64")
);
const txid = "0x" + "a".repeat(64),
  blockHash = "0x" + "b".repeat(64),
  receiver = "0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6";
const transfer =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const topic = (a) => "0x" + "0".repeat(24) + a.slice(2).toLowerCase();
const value = (n) => "0x" + n.toString(16).padStart(64, "0");
function log(
  amount = 15n * 10n ** 18n,
  address = "0x55d398326f99059ff775485246999027b3197955",
  to = receiver,
) {
  return {
    address,
    topics: [transfer, topic("0x" + "1".repeat(40)), topic(to)],
    data: value(amount),
    removed: false,
  };
}
function fixture(overrides = {}, chainId = "0x38") {
  const receipt = {
    transactionHash: txid,
    status: "0x1",
    blockHash,
    blockNumber: "0x64",
    logs: [log()],
    ...overrides,
  };
  const calls = [];
  const transport = async (_url, request) => {
    const body = JSON.parse(request.body);
    calls.push(body.method);
    let result;
    if (body.method === "eth_chainId") result = chainId;
    else if (body.method === "eth_getTransactionReceipt") result = receipt;
    else
      result =
        body.params[0] === "finalized"
          ? { number: "0x70" }
          : { number: "0x64", hash: blockHash };
    return Response.json({ jsonrpc: "2.0", id: body.id, result });
  };
  return { transport, calls };
}
test("finalized USDT BEP20 is matched with 18-decimal exact server amount and multiple recipient logs", async () => {
  const f = fixture({ logs: [log(5n * 10n ** 18n), log(10n * 10n ** 18n)] });
  assert.deepEqual(
    await verifyChainTransfer({
      network: "bep20",
      txid,
      receiver,
      expectedCents: 1500,
      ...f,
    }),
    { status: "matched", received: "15" },
  );
  assert.ok(f.calls.includes("eth_getTransactionReceipt"));
});
test("short, overpaid, fake token, wrong recipient, failed and unfinalized transfers never match", async () => {
  for (const [patch, status] of [
    [{ logs: [log(14n * 10n ** 18n)] }, "amount_mismatch"],
    [{ logs: [log(16n * 10n ** 18n)] }, "amount_mismatch"],
    [
      { logs: [log(15n * 10n ** 18n, "0x" + "f".repeat(40))] },
      "token_mismatch",
    ],
    [
      { logs: [log(15n * 10n ** 18n, undefined, "0x" + "c".repeat(40))] },
      "recipient_mismatch",
    ],
    [{ status: "0x0" }, "failed"],
    [{ blockNumber: "0x99" }, "pending"],
  ]) {
    assert.equal(
      (
        await verifyChainTransfer({
          network: "bep20",
          txid,
          receiver,
          expectedCents: 1500,
          ...fixture(patch),
        })
      ).status,
      status,
    );
  }
});
test("wrong chain, substituted transaction, noncanonical block and malformed transfer amounts fail closed", async () => {
  for (const f of [
    fixture({}, "0x1"),
    fixture({ transactionHash: "0x" + "c".repeat(64) }),
    fixture({ blockHash: "0x" + "d".repeat(64) }),
    fixture({ logs: [{ ...log(), data: "0xinvalid" }] }),
  ])
    await assert.rejects(() =>
      verifyChainTransfer({
        network: "bep20",
        txid,
        receiver,
        expectedCents: 1500,
        ...f,
      }),
    );
});
test("ERC20 uses the official Ethereum token with six decimals and Ethereum chain ID", async () => {
  const f = fixture(
    {
      logs: [log(1599n * 10000n, "0xdac17f958d2ee523a2206206994597c13d831ec7")],
    },
    "0x1",
  );
  assert.deepEqual(
    await verifyChainTransfer({
      network: "erc20",
      txid,
      receiver,
      expectedCents: 1599,
      rpcUrl: "https://rpc.example.invalid",
      ...f,
    }),
    { status: "matched", received: "15.99" },
  );
});
test("TRON checksum and supported contract identity are validated; only solidified successful receipts match", async () => {
  assert.equal(
    tronAddressHex("TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"),
    "a614f803b6fd780986a42c78ec9c7f77e6ded13c",
  );
  assert.throws(() => tronAddressHex("TG8xgXfm7UFoek1VTFZasvdC4fhus2M89k"));
  const address = "TG8xgXfm7UFoek1VTFZasvdC4fhus2M89j";
  const hash = "a".repeat(64);
  const receipt = {
    id: hash,
    blockNumber: 100,
    receipt: { result: "SUCCESS" },
    log: [
      {
        address: "a614f803b6fd780986a42c78ec9c7f77e6ded13c",
        topics: [
          transfer.slice(2),
          "0".repeat(64),
          "0".repeat(24) + tronAddressHex(address),
        ],
        data: value(15n * 10n ** 6n).slice(2),
      },
    ],
  };
  const transport = async (url, request) => {
    assert.equal(
      url,
      "https://api.trongrid.io/walletsolidity/gettransactioninfobyid",
    );
    assert.equal(JSON.parse(request.body).value, hash);
    return Response.json(receipt);
  };
  assert.deepEqual(
    await verifyChainTransfer({
      network: "trc20",
      txid: hash,
      receiver: address,
      expectedCents: 1500,
      transport,
    }),
    { status: "matched", received: "15" },
  );
  receipt.receipt.result = "REVERT";
  assert.equal(
    (
      await verifyChainTransfer({
        network: "trc20",
        txid: hash,
        receiver: address,
        expectedCents: 1500,
        transport,
      })
    ).status,
    "failed",
  );
});
test("missing receipts and unavailable providers cannot return a match", async () => {
  const transport = async (_url, r) => {
    const b = JSON.parse(r.body);
    return Response.json({
      jsonrpc: "2.0",
      id: b.id,
      result: b.method === "eth_chainId" ? "0x38" : null,
    });
  };
  assert.equal(
    (
      await verifyChainTransfer({
        network: "bep20",
        txid,
        receiver,
        expectedCents: 1500,
        transport,
      })
    ).status,
    "not_found",
  );
  await assert.rejects(() =>
    verifyChainTransfer({
      network: "bep20",
      txid,
      receiver,
      expectedCents: 1500,
      transport: async () =>
        Response.json({ error: "unavailable" }, { status: 503 }),
    }),
  );
});
