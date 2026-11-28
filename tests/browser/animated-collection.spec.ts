import { test, expect } from "@playwright/test";

for (const width of [1440, 390, 320]) {
  test(`product showcase switches all views and retains product navigation at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
    const showcase = page.getByTestId("animated-collection");
    await expect(showcase.getByRole("link")).toHaveCount(2);
    await expect(page.locator(".product-card")).toHaveCount(20);
    for (const [label, view] of [
      ["Card view", "card"],
      ["Stack view", "pack"],
      ["List view", "list"],
      ["Stack view", "pack"],
    ]) {
      await showcase.getByRole("button", { name: label, exact: true }).click();
      await expect(showcase).toHaveAttribute("data-view", view);
      await expect(
        showcase.getByRole("button", { name: label, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(showcase.getByRole("link")).toHaveCount(2);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await expect
      .poll(() =>
        showcase
          .locator("article")
          .first()
          .evaluate((el) => {
            const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
            return Math.hypot(m.a, m.b);
          }),
      )
      .toBeCloseTo(1, 2);
    await showcase.screenshot({
      path: `shots/collection/${width}-stack.png`,
      animations: "disabled",
    });
    const azure = showcase.getByRole("link", {
      name: "Explore Azure GPT AI Accounts",
      exact: true,
    });
    await azure.focus();
    await expect(azure).toBeFocused();
    await azure.press("Enter");
    await expect(page).toHaveURL(/\/products\/buy-azure-openai-integration\/$/);
    await expect(page.locator(".detail-price strong")).toHaveText("$999");
    expect(errors).toEqual([]);
  });
}

test("showcase reduced motion keeps all products readable and clickable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  const showcase = page.getByTestId("animated-collection");
  await showcase
    .getByRole("button", { name: "Stack view", exact: true })
    .click();
  for (const link of await showcase.getByRole("link").all()) {
    await expect(link).toBeVisible();
    const bounds = await link.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  }
  await showcase
    .getByRole("button", { name: "List view", exact: true })
    .click();
  await expect(
    showcase.getByRole("heading", { name: "AWS vCPU Accounts", exact: true }),
  ).toBeVisible();
  await expect(showcase.getByText("From $15", { exact: true })).toBeVisible();
});

test("homepage Hero is text-led and preserves the product collection", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(
    page.locator(".hero-background-paths, .infrastructure"),
  ).toHaveCount(0);
  const hero = page.getByTestId("homepage-hero");
  await expect(hero).toBeVisible();
  await expect(
    hero.getByRole("link", { name: "Browse Products", exact: true }),
  ).toHaveAttribute("href", "#marketplace");
  await expect(
    hero.getByRole("link", { name: "View Catalog", exact: true }),
  ).toHaveAttribute("href", "/cloud-service-pricing/");
  await expect(hero.locator("dl > div")).toHaveCount(3);
  await expect(page.locator(".product-card")).toHaveCount(20);
});
