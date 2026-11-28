import { test, expect } from "@playwright/test";

test("product hero is two-column on desktop, image-first on mobile and preserves accessible sections", async ({
  page,
}) => {
  for (const width of [1440, 1024, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/products/buy-aws-ec2-setup/", {
      waitUntil: "networkidle",
    });
    const visual = page.getByTestId("product-visual");
    const heading = page.getByRole("heading", {
      name: "AWS vCPU Accounts",
      exact: true,
    });
    const image = await visual.boundingBox();
    const info = await heading.boundingBox();
    expect(image!.width).toBeGreaterThan(width > 900 ? 350 : 240);
    if (width > 900) expect(image!.x + image!.width).toBeLessThan(info!.x);
    else expect(image!.y + image!.height).toBeLessThan(info!.y);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.getByRole("combobox")).toHaveCount(0);
    await expect(page.getByRole("radio")).toHaveCount(9);
    await expect(
      page.getByText("8–1,920 vCPU tiers", { exact: true }),
    ).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Product sections" });
    for (const name of [
      "Overview",
      "Configurations",
      "Specifications",
      "Features",
      "Delivery",
      "FAQ",
    ])
      await expect(nav.getByRole("link", { name, exact: true })).toBeAttached();
    await expect(nav.getByRole("link", { name: /Reviews/ })).toHaveCount(0);
    if ([1440, 390].includes(width))
      await page.screenshot({
        path: `shots/product-redesign/hero-${width}.png`,
      });
  }
});

test("hero, configuration and summary share exact quantity pricing without enabling unverified payments", async ({
  page,
}) => {
  await page.goto("/products/buy-aws-ec2-setup/", { waitUntil: "networkidle" });
  await page
    .getByRole("spinbutton", { name: "Quantity", exact: true })
    .fill("3");
  await expect(page.getByTestId("hero-total")).toHaveText("$45");
  await expect(page.getByTestId("summary-total")).toHaveText("$45");
  await page
    .getByRole("radio", { name: "AWS 64vCPUs accounts", exact: true })
    .check();
  await expect(page.locator(".detail-price strong")).toHaveText("$110");
  await expect(page.getByTestId("hero-total")).toHaveText("$330");
  await expect(page.getByTestId("summary-total")).toHaveText("$330");
  for (const buy of await page
    .getByRole("button", { name: "Buy Now", exact: true })
    .all())
    await expect(buy).toBeDisabled();
  await page
    .getByRole("button", {
      name: "Add selected configuration to cart",
      exact: true,
    })
    .click();
  await page.goto("/cart/");
  await expect(page.locator(".cart-line-copy")).toContainText(
    "AWS 64vCPUs accounts",
  );
  await expect(page.locator(".summary-price strong")).toHaveText("$330");
  await expect(
    page.locator('.quantity-control [aria-label="Quantity 3"]'),
  ).toHaveText("3");
  await page.goto("/products/buy-cloud-hosting-plans/");
  await page
    .getByRole("spinbutton", { name: "Quantity", exact: true })
    .fill("5");
  await expect(page.getByTestId("hero-total")).toHaveText("Quote required");
  await expect(page.locator(".detail-price strong")).toHaveText(
    "Request a quote",
  );
  await page
    .getByRole("spinbutton", { name: "Quantity", exact: true })
    .fill("1000");
  await expect(
    page.getByRole("spinbutton", { name: "Quantity", exact: true }),
  ).toHaveValue("99");
});
