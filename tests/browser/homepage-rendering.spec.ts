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
    await expect(heading).toContainText("Cloud infrastructure");
    await expect(heading).toBeInViewport();
    await expect(
      page
        .getByRole("banner")
        .getByRole("link", { name: "Saphry home", exact: true }),
    ).toBeVisible();
    await expect(
      page
        .locator(".hero")
        .getByRole("link", { name: "Browse products", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".infrastructure")).toBeVisible();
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

test("hero content stays visible while animation and hydration are running", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  for (const selector of [".hero-copy", ".hero-art"]) {
    const element = page.locator(selector);
    await expect(element).toBeVisible();
    await expect(element).toHaveCSS("opacity", "1");
  }
  await page
    .getByRole("banner")
    .getByRole("link", { name: "All Products", exact: true })
    .click();
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Home", exact: true })
    .click();
  await expect(page.locator(".hero h1")).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".hero-copy")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-art")).toHaveCSS("animation-name", "none");
});
