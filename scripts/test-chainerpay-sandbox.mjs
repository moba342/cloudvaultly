// Explicit operator test: real provider sandbox invoices, in-memory orders, no real funds/fulfillment.
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { randomUUID } from "node:crypto";
import { chromium } from "@playwright/test";
import { loadPublicCatalog } from "./load-public-catalog.mjs";
if (!process.argv.includes("--run")) {
  console.error(
    "Configure test server credentials, then run with --run. Creates simulated provider invoices only; never use live keys.",
  );
  process.exit(1);
}
const key =
  process.env.CHAINERPAY_TEST_PUBLIC_KEY ||
  process.env.CHAINERPAY_PUBLIC_KEY ||
  "";
const secret =
  process.env.CHAINERPAY_TEST_SECRET_KEY ||
  process.env.CHAINERPAY_SECRET_KEY ||
  "";
if (!key.startsWith("pk_test_") || !secret.startsWith("sk_test_")) {
  console.error("Matching test keys are required. No provider request sent.");
  process.exit(1);
}
Object.assign(process.env, {
  CHAINERPAY_ENABLED: "true",
  CHAINERPAY_MODE: "test",
  ORDER_STORE_NAMESPACE: "sandbox/chainerpay",
  CHAINERPAY_TEST_PUBLIC_KEY: key,
  CHAINERPAY_TEST_SECRET_KEY: secret,
});
const moduleUrl = (s) =>
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(s, { mode: "transform" })).toString("base64")}`;
const coreUrl = moduleUrl(
  await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
);
const core = await import(coreUrl);
const gateway = await import(
  moduleUrl(
    (
      await readFile(
        new URL("../lib/payments/chainerpay.ts", import.meta.url),
        "utf8",
      )
    ).replace('"../orders/core"', JSON.stringify(coreUrl)),
  )
);
const { products } = await loadPublicCatalog();
const product = products.find((p) => p.slug === "aws-vcpu-accounts");
const variation = product.variations.find((v) => v.priceCents === 1500);
function memory() {
  let state = { version: 1, orders: [], limits: {} },
    revision = 0;
  return {
    async read() {
      return { state: structuredClone(state), version: String(revision) };
    },
    async write(next, v) {
      if (v !== String(revision)) return false;
      state = structuredClone(next);
      revision++;
      return true;
    },
  };
}
const browser = await chromium.launch({
  headless: true,
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
const results = [];
try {
  for (const [button, status, localStatus] of [
    ["Pay exact amount", "paid", "paid"],
    ["Underpay 60%", "underpaid", "unpaid"],
    ["Expire now", "expired", "failed"],
  ]) {
    const repo = memory();
    const order = await core.placeOrder({
      repository: repo,
      catalog: products,
      input: {
        customer: {
          name: "Sandbox integration fixture",
          email: "sandbox@example.invalid",
        },
        lines: [{ slug: product.slug, variation: variation.id, quantity: 1 }],
      },
      key: randomUUID(),
      accessCode: "x".repeat(43),
      rateKey: "sandbox-fixture",
      eligibility: () => ({ allowed: true, quantity: null }),
      paymentIntent: "chainerpay-test",
    });
    const invoiceOrder = await gateway.startChainerPayment(
      repo,
      order.id,
      () => true,
      undefined,
      Date.now(),
      gateway.chainerConfig().origin,
    );
    const page = await browser.newPage();
    await page.goto(invoiceOrder.chainerPayment.checkoutUrl, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: button, exact: true }).click();
    const deadline = Date.now() + 75000;
    let invoice;
    while (Date.now() < deadline) {
      invoice = await gateway.chainerRequest(
        `/api/v1/invoices/${invoiceOrder.chainerPayment.invoiceId}`,
      );
      if (invoice.status === status) break;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    if (
      invoice?.status !== status ||
      invoice.mode !== "test" ||
      invoice.livemode !== false
    )
      throw Error("Provider scenario failed");
    const verified = await gateway.reconcileChainerPayment(
      repo,
      invoice,
      "sandbox-operator-lookup",
      () => null,
    );
    if (verified.paymentStatus !== localStatus || verified.paidNotification)
      throw Error("Local reconciliation failed");
    const repeated = await gateway.reconcileChainerPayment(
      repo,
      invoice,
      "sandbox-repeat-lookup",
      () => null,
    );
    if (verified.stockCommittedAt !== repeated.stockCommittedAt)
      throw Error("Duplicate stock commit");
    results.push({
      scenario: button,
      providerStatus: status,
      localPaymentStatus: localStatus,
      duplicatesSafe: true,
    });
    await page.close();
  }
  console.log(
    JSON.stringify({
      provider: "ChainerPay",
      mode: "test",
      network: "bep20_usdt",
      results,
      productionOrdersCreated: 0,
      realFunds: false,
      fulfillmentAuthorized: false,
      publicWebhookEndToEndVerified: false,
    }),
  );
} catch {
  console.error(
    "Sandbox integration failed. Secrets, provider bodies and customer records withheld. Live payment authentication was not attempted.",
  );
  process.exitCode = 1;
} finally {
  await browser.close();
}
