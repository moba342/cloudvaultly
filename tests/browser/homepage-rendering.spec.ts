import { test, expect } from "@playwright/test";

for (const width of [1768, 820, 390, 320]) {
  test(`homepage renders its first screen without scripts or fonts at ${width}px`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.route("**/fonts/**", (route) => route.abort());
    await page.goto(`${baseURL}/`, { waitUntil: "load" });
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("Buy Cloud Computing Services for Your Projects");
    await expect(heading).toBeInViewport();
    await expect(
      page
        .getByRole("banner")
        .getByRole("link", { name: "CloudVaultly home", exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("homepage-hero")).toBeVisible();
    await expect(page.locator(".product-card")).toHaveCount(20);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(heading).toHaveCSS("opacity", "1");
    await page.screenshot({
      path: `shots/home-rendering/${width}-no-script.png`,
      animations: "disabled",
    });
    await context.close();
  });
}

test("homepage Hero remains visible after navigation and under reduced motion", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#home-hero-title")).toBeInViewport();
  await page
    .getByRole("banner")
    .getByRole("link", { name: "All Products", exact: true })
    .click();
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#home-hero-title")).toBeInViewport();
  await expect(page.getByTestId("homepage-hero")).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(20);
});
