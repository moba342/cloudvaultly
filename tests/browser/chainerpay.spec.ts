import { test, expect } from "@playwright/test";
import { products } from "../../lib/catalog";
const product = products.find((p) => p.slug === "aws-vcpu-accounts")!;
const variation = product.variations[0];
const id = "CV-CCCCCCCCCCCCCCCCCCCCCCCC";
function receipt(paid = false) {
  return {
    id,
    status: paid ? "confirmed" : "pending-payment",
    paymentStatus: paid ? "paid" : "unpaid",
    paymentIntent: "chainerpay-test",
    createdAt: "2026-11-30T00:00:00Z",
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
    ...(paid
      ? {
          chainerPayment: {
            mode: "test",
            creation: "ready",
            invoiceId: "inv_fixture",
            providerStatus: "paid",
            reference: "0x" + "b".repeat(64),
          },
        }
      : {}),
  };
}
// Browser fixtures only. No merchant API or real payment is involved.
for (const width of [1440, 820, 390, 320])
  test(`ChainerPay test receipt stays private and accurately labeled at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    let paid = false;
    await page.route("**/api/orders/", (r) =>
      r.fulfill({ json: { orders: [receipt()] } }),
    );
    await page.route(`**/api/orders/${id}/`, (r) =>
      r.fulfill({ json: { order: receipt(paid) } }),
    );
    await page.goto(`/orders/?order=${id}&paid=true`);
    await expect(
      page.getByRole("region", { name: "ChainerPay test checkout" }),
    ).toContainText("No real funds");
    await expect(page.locator("[data-payment-status]")).toHaveAttribute(
      "data-payment-status",
      "unpaid",
    );
    paid = true;
    await page
      .getByRole("button", { name: "Refresh order status", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Test order confirmed", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("ChainerPay test payment verified", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/No real funds were received; do not fulfill/),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("ChainerPay refuses unauthenticated invoice creation and unsigned callbacks", async ({
  request,
}) => {
  const payment = await request.post(`/api/orders/${id}/payment/`, {
    headers: { Origin: "http://127.0.0.1:4178" },
    data: {},
  });
  expect(payment.status()).toBe(404);
  const webhook = await request.post("/api/payments/chainerpay/webhook/", {
    data: { type: "invoice.paid", livemode: false },
  });
  // Disabled configuration fails closed; configured test servers reject the missing signature.
  expect([400, 503]).toContain(webhook.status());
});
test("test checkout button uses the owned order endpoint and only redirects to official hosted checkout", async ({
  page,
}) => {
  await page.route("**/api/orders/", (r) =>
    r.fulfill({ json: { orders: [receipt()] } }),
  );
  await page.route(`**/api/orders/${id}/`, (r) =>
    r.fulfill({ json: { order: receipt() } }),
  );
  await page.route(`**/api/orders/${id}/payment/`, (r) =>
    r.fulfill({
      json: {
        order: {
          ...receipt(),
          chainerPayment: {
            mode: "test",
            creation: "ready",
            checkoutUrl: "https://chainerpay.com/pay/inv_fixture",
          },
        },
      },
    }),
  );
  await page.route("https://chainerpay.com/pay/inv_fixture", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<h1>Mock ChainerPay test checkout</h1>",
    }),
  );
  await page.goto(`/orders/?order=${id}`);
  await page
    .getByRole("button", {
      name: "Proceed to Payment — ChainerPay test checkout",
      exact: true,
    })
    .click();
  await expect(page).toHaveURL("https://chainerpay.com/pay/inv_fixture");
});
test("underpaid gateway state disables payment retries and shows reconciliation guidance", async ({
  page,
}) => {
  const order = {
    ...receipt(),
    chainerPayment: {
      mode: "test",
      creation: "ready",
      providerStatus: "underpaid",
      invoiceId: "inv_fixture",
    },
  };
  await page.route("**/api/orders/", (r) =>
    r.fulfill({ json: { orders: [order] } }),
  );
  await page.route(`**/api/orders/${id}/`, (r) =>
    r.fulfill({ json: { order } }),
  );
  await page.goto(`/orders/?order=${id}`);
  await expect(
    page.getByRole("button", {
      name: "Proceed to Payment — ChainerPay test checkout",
      exact: true,
    }),
  ).toBeDisabled();
  await expect(
    page.getByText(/Payment is short of the invoice amount/),
  ).toBeVisible();
  await expect(page.locator("[data-payment-status]")).toHaveAttribute(
    "data-payment-status",
    "unpaid",
  );
});
test("live receipt presentation never labels a server-verified mainnet order as a test or merchant manual payment", async ({
  page,
}) => {
  const order = {
    ...receipt(true),
    paymentIntent: "chainerpay-live",
    chainerPayment: {
      mode: "live",
      creation: "ready",
      providerStatus: "paid",
      invoiceId: "inv_fixture",
      reference: "0x" + "b".repeat(64),
    },
  };
  await page.route("**/api/orders/", (r) =>
    r.fulfill({ json: { orders: [order] } }),
  );
  await page.route(`**/api/orders/${id}/`, (r) =>
    r.fulfill({ json: { order } }),
  );
  await page.goto(`/orders/?order=${id}`);
  await expect(
    page.getByRole("heading", { name: "Order confirmed", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Payment verified by ChainerPay", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    page.getByText("Transaction reference", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Test order confirmed", { exact: true }),
  ).toHaveCount(0);
});
