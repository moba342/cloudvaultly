import { test, expect } from "@playwright/test";
import { products } from "../../lib/catalog";
import { directQuote, configuredWallets } from "../../lib/direct-payments.mjs";
const product = products.find(
  (product) => product.slug === "aws-vcpu-accounts",
)!;
const variation = product.variations[0];
const id = "CV-DDDDDDDDDDDDDDDDDDDDDDDD";
// Explicit browser API fixtures, not actual payments or blockchain verification.
function receipt(paid = false) {
  return {
    id,
    status: paid ? "confirmed" : "pending-payment",
    paymentStatus: paid ? "paid" : "unpaid",
    createdAt: "2026-11-29T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z",
    currency: "USD",
    subtotalCents: variation.priceCents,
    lines: [
      {
        slug: product.slug,
        variation: variation.id,
        quantity: 1,
        productName: product.name,
        variationName: variation.name,
        priceCents: variation.priceCents,
      },
    ],
    manualPayment: directQuote(variation.priceCents!, "bep20"),
    ...(paid
      ? {
          manualVerification: {
            source: "merchant-manual-review",
            verifiedAt: "2026-11-29T00:01:00Z",
            transactionId: "0x" + "a".repeat(64),
          },
        }
      : {}),
  };
}
for (const width of [1440, 820, 390, 320])
  test(`direct wallet receipt remains accurate and responsive at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.route("**/api/orders/", (route) =>
      route.fulfill({ json: { orders: [receipt()] } }),
    );
    await page.route(`**/api/orders/${id}/`, (route) =>
      route.fulfill({ json: { order: receipt() } }),
    );
    await page.goto(`/orders/?order=${id}&paid=true`);
    const instructions = page.getByRole("region", {
      name: "Direct USDT payment instructions",
    });
    await expect(instructions).toContainText("BNB Smart Chain (BEP-20)");
    await expect(
      instructions.getByRole("textbox", {
        name: "Order USDT receiving address",
      }),
    ).toHaveValue(configuredWallets()[0].address);
    await expect(instructions).toContainText("checked manually");
    await expect(page.locator("[data-order-status]")).toHaveAttribute(
      "data-payment-status",
      "unpaid",
    );
    await expect(
      page.getByRole("button", {
        name: /Confirm payment|Create sandbox|Check sandbox/,
      }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("private order refresh reflects merchant-reviewed payment without a public mark-paid action", async ({
  page,
}) => {
  let paid = false;
  await page.route("**/api/orders/", (route) =>
    route.fulfill({ json: { orders: [receipt()] } }),
  );
  await page.route(`**/api/orders/${id}/`, (route) =>
    route.fulfill({ json: { order: receipt(paid) } }),
  );
  await page.goto(`/orders/?order=${id}`);
  paid = true;
  await page
    .getByRole("button", { name: "Refresh order status", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Order confirmed", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Your private orders" }),
  ).toContainText("Payment verified by merchant");
});
test("legacy callback is removed and unauthenticated paid claims cannot create an invoice", async ({
  request,
}) => {
  const removed = await request.post("/api/payments/nowpayments/ipn/", {
    data: { payment_status: "finished" },
  });
  expect([404, 405]).toContain(removed.status());
  const protectedPayment = await request.post(
    "/api/orders/" + id + "/payment/",
    {
      headers: { Origin: "http://127.0.0.1:4178" },
      data: { payment_status: "finished" },
    },
  );
  expect(protectedPayment.status()).toBe(404);
});
test("an expired order does not expose active payment instructions", async ({
  page,
}) => {
  await page.route("**/api/orders/", (route) =>
    route.fulfill({ json: { orders: [] } }),
  );
  await page.route(`**/api/orders/${id}/`, (route) =>
    route.fulfill({ json: { order: { ...receipt(), status: "expired" } } }),
  );
  await page.goto(`/orders/?order=${id}`);
  await expect(
    page.getByRole("region", { name: "Direct USDT payment instructions" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Order expired", exact: true }),
  ).toBeVisible();
});
