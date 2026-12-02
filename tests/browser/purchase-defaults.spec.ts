import { test, expect, type Page } from "@playwright/test";
import { products } from "../../lib/catalog";
import { productPath } from "../../lib/routes.mjs";
import { STORAGE_KEY } from "../../lib/request.mjs";
import { formatUSD } from "../../lib/pricing";
const aws = products.find((product) => product.slug === "aws-vcpu-accounts")!;
const [first, second] = aws.variations;
const initialCart = [
  { slug: aws.slug, variation: first.id, quantity: 7 },
  { slug: aws.slug, variation: second.id, quantity: 2 },
];
async function seed(page: Page, lines = initialCart) {
  await page.addInitScript(
    ({ key, lines }) => {
      if (!sessionStorage.getItem("purchase-fixture-seeded")) {
        localStorage.setItem(key, JSON.stringify(lines));
        sessionStorage.setItem("purchase-fixture-seeded", "yes");
      }
    },
    { key: STORAGE_KEY, lines },
  );
}
async function eligible(page: Page) {
  await page.route("**/api/orders/options/", (route) =>
    route.fulfill({
      json: {
        ready: true,
        eligible: aws.variations.map(
          (variation) => `${aws.slug}:${variation.id}`,
        ),
        paymentMode: "chainerpay-live",
      },
    }),
  );
}
async function savedCart(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || "[]"),
    STORAGE_KEY,
  );
}
for (const width of [1440, 820, 390, 320])
  test(`Buy Now preserves the existing cart and checks out only selected units at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await seed(page);
    await eligible(page);
    await page.goto(productPath(aws.slug));
    await page
      .getByRole("spinbutton", { name: "Quantity", exact: true })
      .fill("3");
    await page
      .getByRole("button", { name: "Buy Now", exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(
      new RegExp(
        `/checkout/\\?buy=${aws.slug}&variation=${first.id}&quantity=3`,
      ),
    );
    await expect(page.locator("[data-checkout-line]")).toHaveCount(1);
    await expect(page.getByTestId("checkout-subtotal")).toHaveText(
      formatUSD(first.priceCents! * 3),
    );
    expect(await savedCart(page)).toEqual(initialCart);
    await page
      .getByRole("button", {
        name: `Increase ${aws.name} checkout quantity`,
        exact: true,
      })
      .click();
    await expect(page.getByTestId("checkout-subtotal")).toHaveText(
      formatUSD(first.priceCents! * 4),
    );
    expect(await savedCart(page)).toEqual(initialCart);
    await page.route("**/api/orders/", async (route) => {
      const input = route.request().postDataJSON();
      expect(input.lines).toEqual([
        { slug: aws.slug, variation: first.id, quantity: 4 },
      ]);
      await route.fulfill({
        status: 201,
        json: {
          order: {
            id: "CV-BBBBBBBBBBBBBBBBBBBBBBBB",
            status: "pending-payment",
            paymentStatus: "unpaid",
            createdAt: "2026-11-29T00:00:00Z",
            expiresAt: "2099-01-01T00:00:00Z",
            currency: "USD",
            subtotalCents: first.priceCents! * 4,
            lines: [
              {
                ...input.lines[0],
                productName: aws.name,
                variationName: first.name,
                priceCents: first.priceCents,
              },
            ],
          },
          recoveryCode: "x".repeat(43),
        },
      });
    });
    await page.getByLabel("Full name").fill("Guest Buyer");
    await page.getByLabel("Email address").fill("guest@example.invalid");
    await page
      .getByRole("button", {
        name: "Place order — pending payment",
        exact: true,
      })
      .click();
    await expect(
      page.getByRole("heading", { name: "Order received", exact: true }),
    ).toBeVisible();
    expect(await savedCart(page)).toEqual(initialCart);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
test("Add to Cart persists exact quantities and variation identity through reload, editing and removal", async ({
  page,
}) => {
  await seed(page, []);
  await eligible(page);
  await page.goto(productPath(aws.slug));
  await page
    .getByRole("spinbutton", { name: "Quantity", exact: true })
    .fill("3");
  await page
    .getByRole("button", {
      name: "Add selected configuration to cart",
      exact: true,
    })
    .click();
  await page.getByRole("radio", { name: second.name, exact: true }).check();
  await page
    .getByRole("spinbutton", { name: "Quantity", exact: true })
    .fill("2");
  await page
    .getByRole("button", {
      name: "Add selected configuration to cart",
      exact: true,
    })
    .click();
  await page.reload();
  expect(await savedCart(page)).toEqual([
    { slug: aws.slug, variation: first.id, quantity: 3 },
    { slug: aws.slug, variation: second.id, quantity: 2 },
  ]);
  await page.goto("/cart/");
  const line = page
    .locator(".cart-line")
    .filter({ has: page.getByText(first.name, { exact: true }) });
  await line
    .getByRole("button", { name: `Increase ${aws.name} quantity`, exact: true })
    .click();
  await expect(line.getByLabel("Quantity 4", { exact: true })).toHaveText("4");
  await line
    .getByRole("button", { name: `Remove ${aws.name}`, exact: true })
    .click();
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await page
    .getByRole("link", { name: "Continue to checkout", exact: true })
    .click();
  await expect(page.getByTestId("checkout-subtotal")).toHaveText(
    formatUSD(second.priceCents! * 2),
  );
});
test("selection refreshes reservation-adjusted stock and prevents ordering a depleted variation", async ({
  page,
}) => {
  let remaining = 2;
  await page.route("**/api/orders/options/", (route) =>
    route.fulfill({
      json: {
        ready: true,
        eligible: remaining
          ? aws.variations.map((v) => `${aws.slug}:${v.id}`)
          : [],
        inventory: {
          [`${aws.slug}:${second.id}`]: {
            known: true,
            status: remaining ? "limited-stock" : "out-of-stock",
            label: remaining ? "Limited Stock" : "Out of Stock",
            quantity: remaining,
            orderable: remaining > 0,
          },
        },
        paymentMode: "chainerpay-live",
      },
    }),
  );
  await page.goto(productPath(aws.slug));
  await page.getByRole("radio", { name: second.name, exact: true }).check();
  const card = page.locator(`[data-variation-id="${second.id}"]`);
  await expect(card).toContainText("2 available");
  await expect(page.locator(".detail-price strong")).toHaveText(
    formatUSD(second.priceCents!),
  );
  remaining = 0;
  await page.getByRole("radio", { name: first.name, exact: true }).check();
  await page.getByRole("radio", { name: second.name, exact: true }).check();
  await expect(card).toContainText("Out of Stock");
  await expect(
    page.getByRole("button", { name: "Buy Now", exact: true }).first(),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", {
      name: "Add selected configuration to cart",
      exact: true,
    }),
  ).toBeDisabled();
});
test("private guest dashboard lists server-authorized receipts without taking payment status from URL flags", async ({
  page,
  request,
}) => {
  const list = await request.get("/api/orders/");
  expect(list.status()).toBe(200);
  expect(await list.json()).toEqual({ orders: [] });
  expect(list.headers()["x-robots-tag"]).toContain("noindex");
  const order = {
    id: "CV-CCCCCCCCCCCCCCCCCCCCCCCC",
    status: "pending-payment",
    paymentStatus: "unpaid",
    createdAt: "2026-11-29T00:00:00Z",
    expiresAt: "2099-01-01T00:00:00Z",
    currency: "USD",
    subtotalCents: first.priceCents!,
    lines: [
      {
        slug: aws.slug,
        variation: first.id,
        quantity: 1,
        productName: aws.name,
        variationName: first.name,
        priceCents: first.priceCents,
      },
    ],
  };
  await page.route("**/api/orders/", (route) =>
    route.fulfill({ json: { orders: [order] } }),
  );
  await page.route(`**/api/orders/${order.id}/`, (route) =>
    route.fulfill({ json: { order } }),
  );
  await page.goto("/orders/?paid=true");
  const dashboard = page.getByRole("region", { name: "Your private orders" });
  await expect(
    dashboard.getByRole("link", { name: order.id, exact: true }),
  ).toBeVisible();
  await dashboard.getByRole("link", { name: order.id, exact: true }).click();
  await expect(page.locator("[data-order-status]")).toHaveAttribute(
    "data-payment-status",
    "unpaid",
  );
  await expect(page.locator("[data-order-status]")).toContainText("Unpaid");
  const stranger = await request.get(`/api/orders/${order.id}/`);
  expect(stranger.status()).toBe(404);
});
test("malformed Buy Now URL does not fall back to checking out existing cart items", async ({
  page,
}) => {
  await seed(page);
  await eligible(page);
  await page.goto(`/checkout/?buy=${aws.slug}&variation=missing&quantity=3`);
  await expect(
    page.getByText(
      "This purchase link is invalid. Choose a product configuration again.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.locator("[data-checkout-line]")).toHaveCount(0);
  expect(await savedCart(page)).toEqual(initialCart);
});
