import { test, expect } from "@playwright/test";
import contact from "../../data/contact.json" with { type: "json" };
import { products } from "../../lib/catalog";
import { productPath } from "../../lib/routes.mjs";
test("published catalog availability reflects owner confirmation without stock-count or payment claims", async ({
  page,
}) => {
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  const cards = page.locator(".product-card");
  await expect(cards).toHaveCount(products.length);
  for (const card of await cards.all()) {
    await expect(
      card.locator('[data-availability="available-to-order"]'),
    ).toHaveText("Available to Order");
    await expect(card).not.toContainText("Availability unverified");
  }
  await page.goto(productPath("aws-vcpu-accounts"), {
    waitUntil: "networkidle",
  });
  const buys = page.getByRole("button", { name: "Buy Now", exact: true });
  for (const button of await buys.all()) await expect(button).toBeDisabled();
});
test("Telegram profile is linked on contact, footer and checkout without automatically sending a message", async ({
  page,
}) => {
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/contact/", { waitUntil: "networkidle" });
    const channel = page
      .locator(".contact-sidebar")
      .getByRole("link", {
        name: `Telegram support ${contact.telegram.label}`,
        exact: true,
      });
    await expect(channel).toHaveAttribute("href", contact.telegram.url);
    await expect(channel).toHaveAttribute("target", "_blank");
    await expect(channel).toContainText(contact.telegram.label);
    const footer = page
      .getByRole("contentinfo")
      .getByRole("link", {
        name: `Telegram support ${contact.telegram.label}`,
        exact: true,
      });
    await expect(footer).toHaveAttribute("href", contact.telegram.url);
    await expect(footer).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto(productPath("aws-vcpu-accounts"));
  await page
    .getByRole("button", {
      name: "Add selected configuration to cart",
      exact: true,
    })
    .click();
  await page.goto("/checkout/");
  await expect(
    page
      .locator("[data-order-status]")
      .getByRole("link", {
        name: `Telegram support ${contact.telegram.label}`,
        exact: true,
      }),
  ).toHaveAttribute("href", contact.telegram.url);
  await expect(page.locator("[data-order-status]")).toContainText(
    "No order placed",
  );
});
