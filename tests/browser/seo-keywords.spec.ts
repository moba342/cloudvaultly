import { test, expect } from "@playwright/test";
import database from "../../data/seo-keywords.json" with { type: "json" };

test("all indexable pages render their assigned keyword strategy and unique metadata", async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const entry of database.pages) {
    await page.goto(entry.url, { waitUntil: "networkidle" });
    await expect(page).toHaveTitle(entry.seoTitle);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://cloudvaultly.com${entry.url}`,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      `https://cloudvaultly.com${entry.url}`,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      entry.metaDescription,
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(entry.h1);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      entry.seoTitle,
    );
    // Include real accordion answers, excluding scripts and shared navigation/footer.
    const body = (
      await page.locator("main").evaluate((element) => {
        const content = element.cloneNode(true) as HTMLElement;
        content
          .querySelectorAll("script, style")
          .forEach((node) => node.remove());
        return content.textContent || "";
      })
    )
      .toLowerCase()
      .replace(/\s+/g, " ");
    for (const keyword of [
      entry.primaryKeyword,
      ...entry.secondaryKeywords,
      ...entry.semanticKeywords,
    ]) {
      expect(body, `${entry.url}: ${keyword}`).toContain(keyword.toLowerCase());
    }
    const searchable =
      `${body} ${entry.seoTitle} ${entry.metaDescription}`.toLowerCase();
    for (const keyword of [
      ...entry.longTailKeywords,
      ...entry.commercialKeywords,
      ...entry.productBuyingKeywords,
    ]) {
      expect(searchable, `${entry.url}: ${keyword}`).toContain(
        keyword.toLowerCase(),
      );
    }
    expect(titles.has(entry.seoTitle)).toBe(false);
    expect(descriptions.has(entry.metaDescription)).toBe(false);
    titles.add(entry.seoTitle);
    descriptions.add(entry.metaDescription);
  }
  for (const url of [
    "/assets/motion/demo.html",
    "/assets/moments/pinned-chapters/demo.html",
  ]) {
    const response = await request.get(url);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  }
  const image = await request.get("/assets/products/aws-vcpu-accounts.webp");
  expect(image.headers()["x-robots-tag"]).toBeUndefined();
  expect(errors).toEqual([]);
});

test("Hero supports narrow screens, reduced motion and both browse actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const hero = page.getByTestId("homepage-hero");
  await expect(hero.locator("h1")).toBeVisible();
  expect(
    await hero.evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await hero
    .getByRole("link", { name: "Browse Products", exact: true })
    .click();
  await expect(page.locator("#marketplace-title")).toBeInViewport();
  await page.evaluate(() => scrollTo(0, 0));
  await hero.getByRole("link", { name: "View Catalog", exact: true }).click();
  await expect(page).toHaveURL(/\/cloud-service-pricing\/$/);
});
