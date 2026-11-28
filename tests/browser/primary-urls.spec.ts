import canonicalSlashes from "../../data/canonical-slash-redirects.json" with { type: "json" };
import { test, expect } from "@playwright/test";
import redirects from "../../data/route-redirects.json" with { type: "json" };
import database from "../../data/seo-keywords.json" with { type: "json" };
test("all migrated routes return a single permanent redirect and preserve query parameters", async ({
  request,
}) => {
  for (const [source, destination] of Object.entries(redirects)) {
    for (const old of [source, source.slice(0, -1)]) {
      const response = await request.get(old + "?category=aws&campaign=seo", {
        maxRedirects: 0,
      });
      expect(response.status(), old).toBe(308);
      const location = new URL(response.headers().location, "http://localhost");
      expect(location.pathname).toBe(destination);
      expect(location.searchParams.get("category")).toBe("aws");
      expect(location.searchParams.get("campaign")).toBe("seo");
    }
    const target = await request.get(destination, { maxRedirects: 0 });
    expect(target.status(), destination).toBe(200);
  }
});
test("legacy product navigation preserves selected-configuration fragments and original cart identity", async ({
  page,
}) => {
  await page.goto("/products/aws-vcpu-accounts/#configurations", {
    waitUntil: "networkidle",
  });
  await expect(page).toHaveURL(
    /\/products\/buy-aws-ec2-setup\/#configurations$/,
  );
  await page
    .getByRole("radio", { name: "AWS 64vCPUs accounts", exact: true })
    .check();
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
});
test("every canonical page is accessible without JavaScript and has its canonical H1", async ({
  browser,
}) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    for (const entry of database.pages) {
      const response = await page.goto(entry.url);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveText(entry.h1);
    }
  } finally {
    await context.close();
  }
});

test("canonical slash normalization preserves filters without preceding legacy redirects", async ({
  request,
}) => {
  for (const [source, target] of Object.entries(canonicalSlashes)) {
    const response = await request.get(source + "?category=azure", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    const location = new URL(response.headers().location, "http://localhost");
    expect(location.pathname).toBe(target);
    expect(location.searchParams.get("category")).toBe("azure");
    expect((await request.get(target, { maxRedirects: 0 })).status()).toBe(200);
  }
});
