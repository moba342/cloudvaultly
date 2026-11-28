// Merchant-only command. It records an independently verified receipt, not an API check.
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { stripTypeScriptTypes } from "node:module";
const argumentsList = process.argv.slice(2);
const value = (key) => argumentsList[argumentsList.indexOf(key) + 1];
if (
  argumentsList.includes("--help") ||
  !argumentsList.includes("--attest-received")
) {
  console.log(
    "After independently checking the actual wallet receipt, run with server storage credentials:\nnode scripts/record-direct-payment.mjs --order CV-... --network bep20|trc20 --txid <transaction> --recipient <received-address> --amount <USDT-received> --attest-received",
  );
  process.exit(argumentsList.includes("--help") ? 0 : 1);
}
const temporary = await mkdtemp(
  new URL("../.next/manual-payment-review-", import.meta.url),
);
try {
  for (const [file, name] of [
    ["lib/orders/core.ts", "core.mjs"],
    ["lib/orders/telegram.ts", "telegram.mjs"],
    ["lib/orders/repository.ts", "repository.mjs"],
    ["lib/orders/manual-payment.ts", "manual.mjs"],
    ["lib/availability.ts", "availability.mjs"],
  ]) {
    let source = stripTypeScriptTypes(await readFile(file, "utf8"), {
      mode: "transform",
    })
      .replaceAll('"./core"', '"./core.mjs"')
      .replaceAll(
        '"@vercel/blob"',
        JSON.stringify(import.meta.resolve("@vercel/blob")),
      )
      .replaceAll(
        '"./routes.mjs"',
        JSON.stringify(new URL("../lib/routes.mjs", import.meta.url).href),
      )
      .replaceAll(
        '"../data/product-availability.json"',
        JSON.stringify(
          new URL("../data/product-availability.json", import.meta.url).href,
        ),
      );
    await writeFile(`${temporary}/${name}`, source);
  }
  const { repository } = await import(
    pathToFileURL(`${temporary}/repository.mjs`)
  );
  const { recordManualPayment } = await import(
    pathToFileURL(`${temporary}/manual.mjs`)
  );
  const { getAvailability } = await import(
    pathToFileURL(`${temporary}/availability.mjs`)
  );
  const order = await recordManualPayment(
    repository,
    value("--order"),
    {
      networkId: value("--network"),
      transactionId: value("--txid"),
      recipient: value("--recipient"),
      amount: value("--amount"),
      attestedReceived: true,
    },
    (line) => getAvailability(line.slug, line.variation).quantity,
  );
  console.log(
    `Recorded merchant-reviewed payment for ${order.id}. No payment API was contacted.`,
  );
  // Payment is already durable. Notification errors must never report payment failure.
  try {
    const { deliverPaidNotifications } = await import(
      pathToFileURL(`${temporary}/telegram.mjs`)
    );
    const result = await deliverPaidNotifications(repository);
    console.log(
      result.configured
        ? "Telegram outbox processed; deferred alerts will retry."
        : "Telegram credentials missing; alert remains queued.",
    );
  } catch {
    console.log(
      "Payment remains recorded; Telegram alert is queued for retry.",
    );
  }
} catch {
  console.error(
    "Payment was not recorded. Verify the invoice, stock, unique transaction, actual receiving wallet and storage configuration. Credentials/customer records withheld.",
  );
  process.exitCode = 1;
} finally {
  await rm(temporary, { recursive: true, force: true });
}
