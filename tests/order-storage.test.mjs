import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const dataUrl = (source) =>
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const coreUrl = dataUrl(
  stripTypeScriptTypes(
    await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
    { mode: "transform" },
  ),
);
const source = stripTypeScriptTypes(
  await readFile(
    new URL("../lib/orders/repository.ts", import.meta.url),
    "utf8",
  ),
  { mode: "transform" },
)
  .replace('"./core"', JSON.stringify(coreUrl))
  .replace(
    '"@vercel/blob"',
    JSON.stringify(import.meta.resolve("@vercel/blob")),
  );
const { encryptJournal, decryptJournal, repository } = await import(
  dataUrl(source)
);
test("encrypted journals use fresh nonces and reject modified ciphertext; oversize writes cannot commit", async () => {
  const previous = process.env.ORDER_ENCRYPTION_KEY;
  process.env.ORDER_ENCRYPTION_KEY = "01".repeat(32);
  try {
    const state = { version: 1, orders: [], limits: {} };
    const first = encryptJournal(state),
      second = encryptJournal(state);
    assert.notDeepEqual(first, second);
    assert.deepEqual(decryptJournal(first), state);
    const modified = Buffer.from(first);
    modified[modified.length - 1] ^= 1;
    assert.throws(() => decryptJournal(modified));
    await assert.rejects(
      () =>
        repository.write(
          { ...state, diagnosticPadding: "x".repeat(16000000) },
          "test-version",
        ),
      /storage requires maintenance/,
    );
  } finally {
    if (previous === undefined) delete process.env.ORDER_ENCRYPTION_KEY;
    else process.env.ORDER_ENCRYPTION_KEY = previous;
  }
});
