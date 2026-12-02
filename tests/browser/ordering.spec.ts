import { test, expect } from "@playwright/test";
import { products } from "../../lib/catalog";
import { STORAGE_KEY } from "../../lib/request.mjs";
import { productPath } from "../../lib/routes.mjs";
const aws = products.find((p) => p.slug === "aws-vcpu-accounts")!;
const variation = aws.variations[0];
// Explicit browser API fixtures; these are not live orders or payment verification.
const fixture = {
  id: "CV-AAAAAAAAAAAAAAAAAAAAAAAA",
  createdAt: "2026-11-29T00:00:00.000Z",
  expiresAt: "2099-01-01T00:00:00.000Z",
  status: "pending-payment",
  paymentStatus: "unpaid",
  currency: "USD",
  subtotalCents: variation.priceCents! * 2,
  lines: [
    {
      slug: aws.slug,
      variation: variation.id,
      quantity: 2,
      productName: aws.name,
      variationName: variation.name,
      priceCents: variation.priceCents!,
    },
  ],
};
async function eligibleFixture(page: import("@playwright/test").Page) {
  await page.route("**/api/orders/options/", (route) =>
    route.fulfill({
      json: {
        ready: true,
        eligible: [`${aws.slug}:${variation.id}`],
        paymentMode: "chainerpay-live",
      },
    }),
  );
  await page.addInitScript(
    ({ key, slug, variation }) =>
      localStorage.setItem(
        key,
        JSON.stringify([{ slug, variation, quantity: 2 }]),
      ),
    { key: STORAGE_KEY, slug: aws.slug, variation: variation.id },
  );
}
for (const width of [1440, 820, 390, 320])
  test(`eligible guest order fixture preserves checkout at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await eligibleFixture(page);
    let submitted: Record<string, unknown> | undefined;
    await page.route("**/api/orders/", async (route) => {
      submitted = route.request().postDataJSON();
      expect(route.request().headers()["idempotency-key"]).toMatch(
        /^[0-9a-f-]{36}$/,
      );
      await route.fulfill({
        status: 201,
        json: { order: fixture, recoveryCode: "x".repeat(43) },
      });
    });
    await page.goto("/checkout/");
    const button = page.getByRole("button", {
      name: "Place order — pending payment",
      exact: true,
    });
    await expect(button).toBeEnabled();
    await button.click();
    await expect(page.locator("#checkout-name")).toBeFocused();
    await page.getByLabel("Full name").fill("Guest Buyer");
    await page.getByLabel("Email address").fill("guest@example.invalid");
    await button.click();
    await expect(
      page.getByRole("heading", { name: "Order received", exact: true }),
    ).toBeVisible();
    expect(submitted).toMatchObject({
      customer: { name: "Guest Buyer", email: "guest@example.invalid" },
      lines: [{ slug: aws.slug, variation: variation.id, quantity: 2 }],
    });
    await expect(page.locator("[data-order-status]")).toHaveAttribute(
      "data-payment-status",
      "unpaid",
    );
    await expect(page.locator("[data-order-status]")).toContainText(
      "Pending payment",
    );
    await expect(
      page.getByRole("link", { name: "Track this order" }),
    ).toHaveAttribute("href", `/orders/?order=${fixture.id}`);
    await expect(page.locator("[data-order-status]")).toContainText(
      "No active USDT invoice",
    );
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key) || "[]"),
        STORAGE_KEY,
      ),
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("server rejection preserves cart and retry idempotency; Buy Now opens checkout for an eligible selection", async ({
  page,
}) => {
  await eligibleFixture(page);
  await page.goto(productPath(aws.slug));
  const buy = page
    .getByRole("button", { name: "Buy Now", exact: true })
    .first();
  await expect(buy).toBeEnabled();
  await buy.click();
  await expect(page).toHaveURL(/\/checkout\//);
  await page.getByLabel("Full name").fill("Guest Buyer");
  await page.getByLabel("Email address").fill("guest@example.invalid");
  const keys: string[] = [];
  await page.route("**/api/orders/", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    await route.fulfill({
      status: 503,
      json: { error: "Fixture storage failure" },
    });
  });
  const submit = page.getByRole("button", {
    name: "Place order — pending payment",
    exact: true,
  });
  await submit.click();
  await expect(page.locator("#checkout-form").getByRole("alert")).toHaveText(
    "Fixture storage failure",
  );
  await submit.click();
  await expect.poll(() => keys.length).toBe(2);
  expect(keys[0]).toBe(keys[1]);
  await expect(
    page.getByRole("heading", { name: "Order received", exact: true }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) || "[]").length,
      STORAGE_KEY,
    ),
  ).toBe(1);
});
test("real API refuses cross-origin writes, private lookups and unauthenticated administration", async ({
  request,
}) => {
  const blocked = await request.post("/api/orders/", {
    headers: { Origin: "https://attacker.invalid" },
    data: {},
  });
  expect(blocked.status()).toBe(403);
  const admin = await request.get("/api/admin/orders/");
  expect(admin.status()).toBe(404);
  const lookup = await request.get("/api/orders/not-an-order/");
  expect(lookup.status()).toBe(404);
  expect(lookup.headers()["cache-control"]).toContain("no-store");
  const options = await request.get("/api/orders/options/");
  expect(options.status()).toBe(200);
  expect((await options.json()).eligible).toEqual([]);
});
test("private tracking renders a saved unpaid receipt without trusting payment URL flags", async ({
  page,
}) => {
  await page.route(`**/api/orders/${fixture.id}/`, (route) =>
    route.fulfill({ json: { order: fixture } }),
  );
  await page.goto(`/orders/?order=${fixture.id}&paid=true`);
  await expect(
    page.getByRole("heading", { name: "Order received", exact: true }),
  ).toBeVisible();
  await expect(page.locator("[data-order-status]")).toContainText("Unpaid");
  await expect(page.locator("[data-order-status]")).not.toContainText(
    "Payment successful",
  );
});
