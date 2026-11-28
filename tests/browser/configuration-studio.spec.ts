import seoDatabase from "../../data/seo-keywords.json" with { type: "json" };
import { productPath } from "../../lib/routes.mjs";
import { test as base, expect } from "@playwright/test";
import { products } from "../../lib/catalog";
import { formatUSD } from "../../lib/pricing";

const test = base.extend<{ audit: void }>({
  audit: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (["error", "warning"].includes(m.type())) errors.push(m.text());
      });
      page.on("requestfailed", (r) => errors.push(r.url()));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
      });
      await use();
      expect(errors, "Product page runtime and asset errors").toEqual([]);
    },
    { auto: true },
  ],
});

for (const [width, columns] of [
  [1440, 3],
  [1024, 2],
  [820, 2],
  [768, 2],
  [390, 1],
  [320, 1],
]) {
  test(`configuration studio uses ${columns} columns at ${width}px without overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/products/buy-aws-bedrock-api-setup/", {
      waitUntil: "networkidle",
    });
    const grid = page.getByTestId("configuration-grid");
    const sizes = await grid.evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
    );
    expect(sizes).toBe(columns);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByRole("radio")).toHaveCount(9);
    for (const radio of await page.getByRole("radio").all())
      await expect(radio).toBeVisible();
    await page.screenshot({
      path: `shots/studio/${width}.png`,
      fullPage: false,
    });
  });
}

test("all catalog configurations retain prices, names and IDs on studio pages", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const product of products) {
    await page.goto(productPath(product.slug), { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveText(
      seoDatabase.pages.find((p) => p.url === productPath(product.slug))!.h1,
    );
    const radios = page.getByRole("radio");
    await expect(radios).toHaveCount(product.variations.length);
    for (const variation of product.variations) {
      const radio = page.getByRole("radio", {
        name: variation.name,
        exact: true,
      });
      await expect(radio).toHaveValue(variation.id);
      await radio.check();
      await expect(radio).toBeChecked();
      await expect(page.locator(".detail-price strong")).toHaveText(
        variation.priceCents === undefined
          ? "Request a quote"
          : formatUSD(variation.priceCents),
      );
      const card = page.locator(`[data-variation-id="${variation.id}"]`);
      await expect(card).toContainText("Selected");
      await expect(card).not.toContainText(
        "Availability requires confirmation",
      );
      await expect(
        card.locator('[data-availability="available-to-order"]'),
      ).toHaveText("Available to Order");
    }
    await expect(
      page.getByRole("button", { name: "Purchasing unavailable", exact: true }),
    ).toBeDisabled();
    const buyButtons = page.getByRole("button", {
      name: "Buy Now",
      exact: true,
    });
    expect(await buyButtons.count()).toBeGreaterThanOrEqual(2);
    for (const buy of await buyButtons.all()) await expect(buy).toBeDisabled();
    await expect(
      page.getByRole("button", {
        name: "Add selected configuration to cart",
        exact: true,
      }),
    ).toBeEnabled();
  }
});

test("keyboard selection, table, FAQ, and sticky request summary remain accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/buy-aws-ec2-setup/", { waitUntil: "networkidle" });
  const first = page.getByRole("radio", {
    name: "AWS Free Trial accounts",
    exact: true,
  });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  const second = page.getByRole("radio", {
    name: "AWS 8vCPUs accounts",
    exact: true,
  });
  await expect(second).toBeChecked();
  await expect(second).toBeFocused();
  await expect(page.locator(".detail-price strong")).toHaveText("$25");
  const bar = page.getByRole("complementary", {
    name: "Selected configuration summary",
  });
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("AWS 8vCPUs accounts");
  const bounds = await bar.boundingBox();
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(844);
  await bar.getByRole("button", { name: "Add selection to request" }).click();
  await page
    .getByRole("region", { name: "Configuration comparison", exact: true })
    .scrollIntoViewIfNeeded();
  const table = page.getByRole("table");
  await expect(
    table.getByRole("rowheader", { name: "AWS 8vCPUs accounts", exact: true }),
  ).toBeVisible();
  await page.locator("#product-faq").scrollIntoViewIfNeeded();
  await page
    .locator("#product-faq summary")
    .filter({ hasText: "Can I purchase this configuration now?" })
    .click();
  await expect(page.locator("#product-faq details[open]")).toContainText(
    "Online payments are not connected",
  );
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(bar).toHaveCount(0);
  await page.goto("/cart/");
  await expect(page.locator(".cart-line-copy")).toContainText(
    "AWS 8vCPUs accounts",
  );
  await expect(page.locator(".summary-price strong")).toHaveText("$25");
});

test("product facts, prices and FAQs are server rendered without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  await page.goto("/products/buy-azure-account-setup/");
  await expect(page.locator("h1")).toHaveText("Azure Accounts");
  await expect(page.getByRole("radio")).toHaveCount(4);
  await expect(page.getByTestId("configuration-grid")).toContainText("$7,550");
  await expect(page.getByRole("table")).toContainText("$1,500");
  await page
    .locator("#product-faq summary")
    .filter({ hasText: "How and when is the service delivered?" })
    .click();
  await expect(page.locator("#product-faq details[open]")).toContainText(
    "No delivery window is guaranteed",
  );
  await context.close();
});

test("reduced-motion studio supports selection and product navigation without stale state", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/products/buy-aws-ec2-setup/");
  await page
    .getByRole("radio", { name: "AWS 1920vCPUs accounts", exact: true })
    .check();
  await expect(page.locator(".detail-price strong")).toHaveText("$1,299");
  const related = page.locator('section[aria-labelledby="related-title"]');
  const image = related.locator("img.product-illustration").first();
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      image.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  const target = related.locator("h3 a").first();
  const href = await target.getAttribute("href");
  await target.click();
  await expect(page).toHaveURL(new RegExp(href! + "$"));
  await expect(page.getByRole("radio").first()).toBeChecked();
});
