import { productPath } from "../../lib/routes.mjs";
import { test, expect } from "@playwright/test";
import { products } from "../../lib/catalog";
import { formatUSD } from "../../lib/pricing";

test("shared amber cards preserve catalog pricing and require product-page configuration", async ({
  page,
}) => {
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  const cards = page.locator(".premium-product-card");
  await expect(cards).toHaveCount(products.length);
  await expect(cards.getByRole("combobox")).toHaveCount(0);
  for (const product of products) {
    const card = cards.filter({
      has: page.getByRole("heading", { name: product.name, exact: true }),
    });
    await expect(
      card.getByRole("link", { name: "View Details", exact: true }),
    ).toHaveAttribute("href", productPath(product.slug));
    await expect(
      card.locator('[data-availability="available-to-order"]'),
    ).toHaveText("Available to Order");
    await expect(card).not.toContainText("Availability unverified");
    const prices = product.variations.map((v) => v.priceCents);
    await expect(card.locator("strong")).toContainText(
      prices.some((p) => p === undefined)
        ? "Request a quote"
        : formatUSD(Math.min(...(prices as number[]))),
    );
    await expect(
      card.getByRole("button", {
        name: `Add ${product.name} to cart`,
        exact: true,
      }),
    ).toHaveAccessibleDescription(
      "Choose a configuration on the product page before adding to cart.",
    );
  }
  for (const route of [
    "/providers/buy-aws-cloud-services/",
    "/products/buy-aws-ec2-setup/",
  ]) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator(".premium-product-card").first()).toBeVisible();
    await expect(
      page.locator(".product-card:not(.premium-product-card)"),
    ).toHaveCount(0);
  }
});

test("amber card grid aligns actions and respects reduced motion at all breakpoints", async ({
  page,
}) => {
  for (const [width, columns] of [
    [1920, 3],
    [1600, 3],
    [1440, 3],
    [1024, 2],
    [820, 2],
    [390, 1],
    [320, 1],
  ]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
    const grid = page.locator(".product-grid");
    expect(
      await grid.evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
      ),
    ).toBe(columns);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const row = page.locator(".premium-product-card");
    const bounds = await Promise.all(
      Array.from({ length: columns }, (_, i) =>
        row
          .nth(i)
          .getByRole("button", { name: /Add .* to cart/ })
          .boundingBox(),
      ),
    );
    for (const box of bounds) {
      expect(box!.height).toBeGreaterThanOrEqual(48);
      expect(Math.abs(box!.y - bounds[0]!.y)).toBeLessThanOrEqual(1);
    }
    if ([1440, 390].includes(width))
      await row
        .first()
        .screenshot({ path: `shots/obsidian-amber/card-${width}.png` });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  const card = page.locator(".premium-product-card").first();
  await card.hover();
  await expect(card).toHaveCSS("transform", "none");
  expect(
    await card.evaluate((el) => getComputedStyle(el, "::after").animationName),
  ).toBe("none");
});
