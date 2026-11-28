import { productPath } from "../../lib/routes.mjs";
import { test as base, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { captureVisualContract, viewports } from "./visual-contract";
import { accountProducts } from "../../lib/account-catalog";
import { formatUSD, requestPricing } from "../../lib/pricing";
import { products } from "../../lib/catalog";
import {
  productCategories,
  productCategoryId,
  matchesProductSearch,
} from "../../lib/product-categories";

const test = base.extend<{ runtimeAudit: void }>({
  runtimeAudit: [
    async ({ page }, use) => {
      const failures: string[] = [];
      const cancelledFavicons = new Set<string>();
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type()))
          failures.push(`${message.type()}: ${message.text()}`);
      });
      page.on("requestfailed", (request) => {
        const reason = request.failure()?.errorText;
        // Chrome can cancel a superseded favicon when query-string navigation
        // replaces Next metadata. Verify the actual asset instead of treating
        // that browser cancellation as a missing or broken resource.
        if (
          reason === "net::ERR_ABORTED" &&
          new URL(request.url()).pathname === "/icon.svg"
        )
          cancelledFavicons.add(request.url());
        else failures.push(`${request.url()}: ${reason}`);
      });
      page.on("response", (response) => {
        if (response.status() >= 400)
          failures.push(`${response.status()}: ${response.url()}`);
      });
      await use();
      for (const url of cancelledFavicons) {
        const response = await page.request.get(url);
        expect(response.status(), "Cancelled favicon remains accessible").toBe(
          200,
        );
        expect(response.headers()["content-type"]).toContain("image/svg+xml");
        expect(await response.text()).toContain("<svg");
      }
      expect(
        failures,
        "Browser console, hydration, and network errors",
      ).toEqual([]);
    },
    { auto: true },
  ],
});

function layoutOnly(
  contract: Awaited<ReturnType<typeof captureVisualContract>>,
) {
  return Object.fromEntries(
    Object.entries(contract).map(([selector, style]) => [
      selector,
      {
        x: style.x,
        y: style.y,
        width: style.width,
        height: style.height,
        display: style.display,
        gridTemplateColumns: style.gridTemplateColumns,
      },
    ]),
  );
}

for (const viewport of viewports) {
  test(`preserves the header, palette and product-led homepage at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    const baseline = JSON.parse(
      readFileSync("tests/fixtures/visual-baseline.json", "utf8"),
    );
    const actual = layoutOnly(await captureVisualContract(page));
    const expected = layoutOnly(baseline[viewport.width]);
    expect(actual[".site-header"]).toEqual(expected[".site-header"]);
    await expect(page.getByTestId("homepage-hero")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Your next configuration starts here.",
        exact: true,
      }),
    ).toBeVisible();
    expect({
      ...actual[".site-footer"],
      y: expected[".site-footer"].y,
    }).toEqual(expected[".site-footer"]);
    const ordered = [
      ".marketplace-section",
      "#marketplace-value",
      "#marketplace-benefits",
      "#catalog-at-a-glance",
      "#provider-reach",
      "#marketplace-trust",
      "#home-faq",
      "#next-build",
    ];
    for (let i = 0; i < ordered.length; i++) {
      const bounds = actual[ordered[i]];
      expect(bounds.width).toBeLessThanOrEqual(viewport.width);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.height).toBeGreaterThan(100);
      if (i)
        expect(bounds.y).toBeGreaterThanOrEqual(
          actual[ordered[i - 1]].y + actual[ordered[i - 1]].height - 0.5,
        );
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(
      page.locator(".marketplace-section .product-card"),
    ).toHaveCount(products.length);
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(0, 0, 0)",
    );
    await expect(page.locator("#next-build .btn.primary")).toHaveCSS(
      "background-color",
      "rgb(255, 126, 0)",
    );
    await expect(page.locator("#next-build .btn.primary")).toHaveCSS(
      "color",
      "rgb(0, 0, 0)",
    );
    await expect(page.locator(".product-card").first()).toHaveCSS(
      "border-radius",
      viewport.width <= 600 ? "20px" : "24px",
    );
    if ([1440, 390].includes(viewport.width)) {
      for (const id of [
        "marketplace-benefits",
        "provider-reach",
        "marketplace-trust",
        "home-faq",
      ]) {
        await page.locator(`#${id}`).screenshot({
          path: `shots/home-redesign/${viewport.width}-${id}.png`,
          animations: "disabled",
        });
      }
    }
    await page.screenshot({
      path: `shots/temporal/${viewport.width}.png`,
      fullPage: false,
      animations: "disabled",
    });
  });
}

test("all marketplace routes load and hydrate without runtime or asset errors", async ({
  page,
  request,
}) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const routes = Array.from(
    (await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g),
    (match) => new URL(match[1]).pathname,
  );
  routes.push(
    "/cart/",
    "/checkout/",
    "/orders/",
    "/policies/privacy/",
    "/policies/terms/",
    "/policies/refunds/",
  );
  for (const route of new Set(routes)) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("pinned chapters scroll and remount after client navigation", async ({
  page,
  baseURL,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const section = page.locator('[data-moment="pinned-chapters"]');
  for (let round = 0; round < 3; round++) {
    await expect(section).toHaveAttribute("data-moment-mounted", "1");
    await expect(section).toHaveClass(/is-live/);
    await expect(
      section.locator(".mo-pc__visuals > .mo-pc__visual"),
    ).toHaveCount(3);
    for (const [progress, index] of [
      [0.05, 0],
      [0.5, 1],
      [0.95, 2],
    ]) {
      await section.evaluate((element, progress) => {
        const box = element.getBoundingClientRect();
        window.scrollTo(
          0,
          box.top + scrollY + progress * (box.height - innerHeight),
        );
      }, progress);
      await expect(section.locator(".mo-pc__step").nth(index)).toHaveClass(
        /is-on/,
      );
    }
    await expect(section.locator(".mo-pc__p-in")).toHaveCount(3);
    await page.locator('header a[href="/cloud-service-pricing/"]').click();
    await expect(page).toHaveURL(/\/cloud-service-pricing\/$/);
    await page
      .getByRole("banner")
      .getByRole("link", { name: "CloudVaultly home", exact: true })
      .click();
    await expect(page).toHaveURL(`${baseURL}/`);
  }
});

test("reduced motion keeps every chapter readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const section = page.locator('[data-moment="pinned-chapters"]');
  await expect(section).toHaveAttribute("data-moment-mounted", "1");
  await expect(section).not.toHaveClass(/is-live/);
  await expect(section.locator(".mo-pc__step .mo-pc__visual")).toHaveCount(3);
  for (const paragraph of await section.locator(".mo-pc__step p").all())
    await expect(paragraph).toBeVisible();
  await expect(page.locator("h1")).toBeVisible();
});

test("mobile search, configurations, comparison, cart, and quote download work", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .locator(
      'nav[aria-label="Main navigation"] a[href="/cloud-service-pricing/"]',
    )
    .click();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  await page.getByRole("button", { name: "Search products" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the marketplace" });
  await expect(dialog).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search the marketplace" })
    .fill("AWS vCPU Accounts");
  await dialog.getByRole("link", { name: /AWS vCPU Accounts/ }).click();
  await page
    .getByRole("radio", { name: "AWS 64vCPUs accounts", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare service", exact: true })
    .first()
    .click();
  await page
    .getByRole("radio", { name: "AWS Free Trial accounts", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page.locator('header a[href="/cart/"]').click();
  await expect(page.locator(".cart-line")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Increase AWS vCPU Accounts quantity" })
    .first()
    .click();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".cart-line")).toHaveCount(2);
  await expect(page.locator(".cart-count")).toHaveText("3");
  await page.getByRole("link", { name: "Review quote request" }).click();
  await page
    .getByRole("textbox", { name: "Full name" })
    .fill("Production Smoke Test");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("qa@example.com");
  await page
    .getByRole("textbox", { name: "Project requirements" })
    .fill(
      "Verify configured service request download without submitting an order.",
    );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download quote request" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("cloudvaultly-quote-request.txt");
  const file = await download.path();
  expect(file).not.toBeNull();
  if (!file) throw new Error("Quote download file missing");
  expect(readFileSync(file, "utf8")).toContain(
    "AWS 64vCPUs accounts / Quantity: 2",
  );
  await page.goto("/compare-cloud-service-prices/", {
    waitUntil: "networkidle",
  });
  await expect(page.locator(".comparison-table")).toContainText(
    "AWS vCPU Accounts",
  );
});

test("server-rendered content remains readable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".mo-pc__step .mo-pc__visual")).toHaveCount(3);
  } finally {
    await context.close();
  }
});

test("all owner-supplied account variations retain their confirmed USD prices", () => {
  const expected = [
    [15, 25, 35, 110, 145, 199, 299, 499, 1299],
    [1250, 2500, 6500, 18000],
    [70, 70, 900, 5500, 6500, 9999, 1099, 1099, 2500],
    [35, 55, 7550, 1500],
    [999, 1999, 5500, 14500],
    [20, 30, 5800, 9800],
    [55, 80, 199, 699, 1299, 2999],
    [299, 999, 1899, 5500],
    [30, 35],
    [30, 50],
    [30, 120, 480],
    [45, 120],
    [30, 80],
    [500, 899, 1599],
    [30, 75],
    [45, 120, 80],
    [50, 85],
    [30, 55, 55],
  ];
  expect(accountProducts).toHaveLength(18);
  expect(accountProducts.flatMap((p) => p.variations)).toHaveLength(68);
  expect(
    accountProducts.map((p) => p.variations.map((v) => v.priceCents)),
  ).toEqual(expected.map((prices) => prices.map((p) => p * 100)));
  expect(new Set(accountProducts.map((p) => p.slug)).size).toBe(18);
  for (const p of accountProducts)
    expect(new Set(p.variations.map((v) => v.id)).size).toBe(
      p.variations.length,
    );
  expect(
    requestPricing([
      { slug: "aws-vcpu-accounts", variation: "option-02", quantity: 3 },
      { slug: "azure-accounts", variation: "option-03", quantity: 2 },
    ]),
  ).toEqual({ subtotalCents: 1517500, quoteRequired: false });
  expect(
    requestPricing([
      { slug: "aws-vcpu-accounts", variation: "option-02", quantity: 2 },
      { slug: "cloud-hosting", variation: "website", quantity: 1 },
    ]),
  ).toEqual({ subtotalCents: 5000, quoteRequired: true });
  expect(formatUSD(109900)).toBe("$1,099");
});

test("account selection updates prices, cart quantities, and downloaded request", async ({
  page,
}) => {
  await page.goto("/products/buy-aws-ec2-setup/");
  await expect(page.locator(".detail-price strong")).toHaveText("$15");
  await page.getByRole("radio", { name: /AWS 64vCPUs accounts/ }).check();
  await expect(page.locator(".detail-price strong")).toHaveText("$110");
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page.goto("/cart/");
  await expect(page.locator(".cart-line-copy")).toContainText(
    "AWS 64vCPUs accounts",
  );
  await expect(page.locator(".summary-price strong")).toHaveText("$110");
  await page
    .getByRole("button", {
      name: "Increase AWS vCPU Accounts quantity",
      exact: true,
    })
    .click();
  await expect(page.locator(".summary-price strong")).toHaveText("$220");
  await page.goto("/checkout/");
  await page.getByRole("textbox", { name: "Full name" }).fill("Account Buyer");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("buyer@example.com");
  await page
    .getByRole("textbox", { name: "Project requirements" })
    .fill("Please confirm region and availability for this configuration.");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download quote request" }).click();
  const download = await downloadPromise;
  const file = await download.path();
  expect(file).toBeTruthy();
  const text = readFileSync(file!, "utf8");
  expect(text).toContain("Unit: $110 USD / Line: $220 USD");
  expect(text).toContain("Listed configuration subtotal: $220 USD");
});

test("new product illustrations load and long account labels fit on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/buy-aws-bedrock-api-setup/");
  await expect(page.getByRole("radio")).toHaveCount(9);
  const image = page.locator(".detail-art img");
  await expect(image).toBeVisible();
  await expect
    .poll(() =>
      image.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
    )
    .toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/providers/buy-digitalocean-cloud-services/");
  await expect(page.locator("h1")).toContainText("DigitalOcean");
  await expect(page.locator(".product-card")).toHaveCount(1);
});

test("request drafts do not require contact information or manual confirmation", async ({
  page,
}) => {
  await page.goto("/products/buy-aws-ec2-setup/");
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page.goto("/checkout/");
  await expect(
    page.getByRole("textbox", { name: "Full name" }),
  ).not.toHaveAttribute("required", "");
  await expect(
    page.getByRole("textbox", { name: "Email address" }),
  ).not.toHaveAttribute("required", "");
  await expect(
    page.getByRole("textbox", { name: "Project requirements" }),
  ).not.toHaveAttribute("required", "");
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.locator("#purchase-terms")).toContainText(
    "refund eligibility",
  );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download quote request" }).click();
  const download = await downloadPromise;
  const file = await download.path();
  expect(file).toBeTruthy();
  const text = readFileSync(file!, "utf8");
  expect(text).toContain("Name: Not provided");
  expect(text).toContain("Email: Not provided");
  expect(text).toContain("Unit: $15 USD / Line: $15 USD");
  expect(text).toContain("No payment has been collected");
});

test("internal master reconciliation matches every existing owner variation exactly", () => {
  const master = JSON.parse(
    readFileSync("data/internal/master-catalog.json", "utf8"),
  );
  const ownerRecords = master.records.filter(
    (r: { publicationStatus: string }) =>
      r.publicationStatus === "existing-storefront-listing",
  );
  expect(ownerRecords).toEqual(
    accountProducts.flatMap((p) =>
      p.variations.map((v) => ({
        id: `${p.slug}:${v.id}`,
        productId: p.slug,
        variationId: v.id,
        productName: p.name,
        name: v.name,
        priceCents: v.priceCents,
        currency: "USD",
        providerId: p.provider,
        category: p.category,
        specifications: p.specs,
        description: v.description,
        publicationStatus: "existing-storefront-listing",
        salesEligibility: "unverified",
        source: {
          kind: "owner-confirmed-runtime",
          file: "lib/account-catalog.ts",
        },
      })),
    ),
  );
});

for (const width of [1440, 1024, 390]) {
  test(`header has the seven requested destinations at ${width}px`, async ({
    page,
    request,
  }) => {
    const finishRouteImages = () =>
      page.locator("img").evaluateAll(async (nodes) => {
        await Promise.all(
          nodes.map(async (node) => {
            if (!(node instanceof HTMLImageElement))
              throw new Error("Expected a real image element");
            // Exercise and decode every actual asset before leaving this SPA route.
            // This preserves the error audit and also checks off-screen lazy images.
            node.loading = "eager";
            await node.decode();
          }),
        );
      });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await finishRouteImages();
    const toggle = page.getByRole("button", { name: "Open menu", exact: true });
    if (await toggle.isVisible()) await toggle.click();
    const menu = page.getByRole("navigation", {
      name: "Main navigation",
      exact: true,
    });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link")).toHaveText([
      "Home",
      "All Products",
      "Product Categories",
      "Compare",
      "Guides",
      "FAQ",
      "Contact Us",
    ]);
    for (const href of [
      "/",
      "/cloud-service-pricing/",
      "/shop-cloud-services-by-category/",
      "/compare-cloud-service-prices/",
      "/cloud-service-buying-guide/",
      "/faq/",
      "/contact/",
    ]) {
      expect((await request.get(href)).status()).toBe(200);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await menu
      .getByRole("link", { name: "Product Categories", exact: true })
      .click();
    await expect(page).toHaveURL(/\/shop-cloud-services-by-category\/$/);
    if (width <= 1100)
      await expect(
        page.getByRole("button", { name: "Open menu", exact: true }),
      ).toBeVisible();
    await expect(page.locator(".directory-grid > a")).toHaveCount(
      productCategories.length,
    );
    await finishRouteImages();
    await page
      .locator(".directory-grid")
      .getByRole("link", { name: /Microsoft Azure/ })
      .click();
    await expect(page.locator(".catalog-tabs button.active")).toHaveText(
      "Microsoft Azure",
    );
    await finishRouteImages();
    await page.goto("/cloud-service-buying-guide/", {
      waitUntil: "networkidle",
    });
    await expect(page.locator("h1")).toHaveText("Cloud Service Buying Guide");
    await expect(page.locator(".policy-content section")).toHaveCount(3);
  });
}

test("product categories partition the published catalog without exposing internal additions", () => {
  expect(productCategories.map((c) => c.label)).toEqual([
    "AWS",
    "Microsoft Azure",
    "Google Cloud",
    "DigitalOcean",
    "Hetzner",
    "Kamatera",
    "Linode",
    "Oracle Cloud",
    "OVHcloud",
    "Amazon SES",
    "UpCloud",
    "IBM Cloud",
    "Heroku",
    "Vultr",
    "Alibaba Cloud",
    "Atlantic Cloud",
  ]);
  expect(productCategories.reduce((sum, c) => sum + c.productCount, 0)).toBe(
    products.length,
  );
  expect(
    productCategoryId(products.find((p) => p.slug === "amazon-ses-accounts")!),
  ).toBe("amazon-ses");
  expect(productCategories.find((c) => c.id === "alibaba")?.productCount).toBe(
    0,
  );
  expect(productCategories.find((c) => c.id === "atlantic")?.productCount).toBe(
    0,
  );
  expect(
    products.every((p) =>
      productCategories.some((c) => c.id === productCategoryId(p)),
    ),
  ).toBe(true);
  expect(
    matchesProductSearch(
      products.find((p) => p.slug === "aws-vcpu-accounts")!,
      "1920vCPUs",
    ),
  ).toBe(true);
});

test("every product category filters correctly, persists in URLs, and resets to all products", async ({
  page,
}) => {
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  const nav = page.getByRole("group", {
    name: "Product categories",
    exact: true,
  });
  await expect(nav.getByRole("button")).toHaveCount(17);
  await expect(page.locator(".product-card")).toHaveCount(products.length);
  for (const category of productCategories) {
    await nav
      .getByRole("button", { name: category.label, exact: true })
      .click();
    await expect(page.locator(".catalog-tabs button.active")).toContainText(
      category.label,
    );
    await expect(page.locator(".product-card")).toHaveCount(
      category.productCount,
    );
    expect(new URL(page.url()).searchParams.get("category")).toBe(category.id);
    await page.waitForLoadState("networkidle");
    const names = products
      .filter((p) => productCategoryId(p) === category.id)
      .map((p) => p.name);
    expect(await page.locator(".product-info h3").allTextContents()).toEqual(
      names,
    );
    if (!category.productCount)
      await expect(
        page.getByRole("heading", { name: "No products found" }),
      ).toBeVisible();
  }
  await nav.getByRole("button", { name: "All Products", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(products.length);
  await page.waitForLoadState("networkidle");
  await page.goto("/cloud-service-pricing/?category=amazon-ses", {
    waitUntil: "networkidle",
  });
  await expect(page.locator(".product-info h3")).toHaveText(
    "Amazon SES Account",
  );
  await page
    .getByRole("textbox", { name: "Search products", exact: true })
    .fill("50K");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".catalog-tabs button.active")).toHaveText(
    "Amazon SES",
  );
  await nav
    .getByRole("button", { name: "Microsoft Azure", exact: true })
    .click();
  await expect(page.locator(".catalog-tabs button.active")).toContainText(
    "Microsoft Azure",
  );
  await page.waitForLoadState("networkidle");
  await page.goBack({ waitUntil: "networkidle" });
  await expect(page.locator(".catalog-tabs button.active")).toHaveText(
    "Amazon SES",
  );
});

for (const width of [820, 390])
  test(`product category navigation scrolls horizontally at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
    const nav = page.locator(".catalog-tabs");
    expect(await nav.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
      true,
    );
    await nav
      .getByRole("button", { name: "Atlantic Cloud", exact: true })
      .click();
    await expect(page.locator(".catalog-tabs button.active")).toHaveText(
      "Atlantic Cloud",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Reset filters" }).click();
    await expect(page.locator(".product-card")).toHaveCount(products.length);
  });

test("homepage cards require product-page configuration before adding exact-price variations", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const product = accountProducts.find((p) => p.slug === "aws-vcpu-accounts")!;
  const card = page.locator(".marketplace-section .product-card").filter({
    has: page.getByRole("heading", { name: product.name, exact: true }),
  });
  await expect(
    card.getByRole("link", { name: "View Details", exact: true }),
  ).toHaveAttribute("href", productPath(product.slug));
  await expect(
    card.getByText("Availability unverified", { exact: true }),
  ).toHaveCount(0);
  await expect(card.getByRole("combobox")).toHaveCount(0);
  await expect(card.locator("strong")).toContainText("$15");
  await card
    .getByRole("button", { name: `Add ${product.name} to cart`, exact: true })
    .click();
  await expect(page).toHaveURL(
    new RegExp(productPath(product.slug) + `#configurations$`),
  );
  await page.goto("/cart/");
  await expect(page.locator(".cart-line")).toHaveCount(0);
  await page.goto(productPath(product.slug) + `#configurations`);
  const variation = product.variations[3];
  await page.getByRole("radio", { name: variation.name, exact: true }).check();
  await expect(page.locator(".detail-price strong")).toHaveText(
    formatUSD(variation.priceCents!),
  );
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page.goto("/");
  const unpriced = products.find((p) => p.slug === "cloud-hosting")!;
  const quoteCard = page.locator(".marketplace-section .product-card").filter({
    has: page.getByRole("heading", { name: unpriced.name, exact: true }),
  });
  await expect(quoteCard.getByRole("combobox")).toHaveCount(0);
  await expect(
    quoteCard.getByText("Request a quote", { exact: true }),
  ).toBeVisible();
  await quoteCard
    .getByRole("button", { name: `Add ${unpriced.name} to cart`, exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/products\/buy-cloud-hosting-plans\/#configurations$/,
  );
  await page
    .getByRole("radio", { name: "Application hosting", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page
    .getByRole("banner")
    .getByRole("link", { name: /cart|request/i })
    .click();
  await expect(page).toHaveURL(/\/cart\/$/);
  await expect(page.getByText(variation.name, { exact: true })).toBeVisible();
  await expect(
    page.getByText("Application hosting", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      `${formatUSD(variation.priceCents!)} each · ${formatUSD(variation.priceCents!)}`,
      { exact: true },
    ),
  ).toBeVisible();
});

test("homepage factual proof, metrics, FAQ and provider navigation stay accurate", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const metrics = page.locator("#catalog-at-a-glance");
  await expect(metrics.locator("strong")).toHaveText(["13", "20", "72", "68"]);
  const proof = page.locator("#marketplace-trust");
  await expect(
    proof.getByRole("heading", { name: "Trusted by Builders & Innovators" }),
  ).toBeVisible();
  await expect(proof.locator("article")).toHaveCount(6);
  await expect(proof.locator("blockquote")).toHaveCount(0);
  await expect(
    proof.getByText("Verified customer", { exact: true }),
  ).toHaveCount(0);
  for (const role of [
    "AI Developer",
    "SaaS Founder",
    "Cloud Engineer",
    "Agency Owner",
    "Software Developer",
    "IT Consultant",
  ])
    await expect(proof.getByText(role, { exact: true })).toBeVisible();
  const faq = page.locator("#home-faq details").first();
  await faq.locator("summary").click();
  await expect(faq.locator("p")).toBeVisible();
  await faq.locator("summary").click();
  await expect(faq).not.toHaveAttribute("open", "");
  await expect(
    page.locator(
      "#provider-reach a[href^='/providers/'], #provider-reach a[href='/compare-cloud-provider-pricing/']",
    ),
  ).toHaveCount(14);
  await page
    .locator("#provider-reach a[href='/providers/buy-aws-cloud-services/']")
    .click();
  await expect(page).toHaveURL(/\/providers\/buy-aws-cloud-services\/$/);
});

test("homepage remains usable at 320px with full-width product actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const card = page.locator(".marketplace-section .product-card").first();
  for (const control of [
    card.getByRole("button", { name: /Add .* to cart/ }),
    card.getByRole("link", { name: "View Details", exact: true }),
  ]) {
    await control.scrollIntoViewIfNeeded();
    const bounds = await control.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
  }
  const proof = page.locator("#marketplace-trust");
  await expect(proof.locator("article")).toHaveCount(6);
});

test("retired services disappear from discovery while approved equivalents remain", async ({
  page,
  request,
}) => {
  const retired = [
    "aws-cloud-compute",
    "azure-ai-api",
    "authorized-cloud-setup",
    "gpu-infrastructure",
  ];
  expect(products).toHaveLength(20);
  for (const slug of retired)
    expect(products.some((p) => p.slug === slug)).toBe(false);
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  await expect(page.locator(".product-card")).toHaveCount(20);
  for (const slug of retired)
    await expect(page.locator(`a[href='/products/${slug}/']`)).toHaveCount(0);
  for (const name of [
    "AWS cloud compute",
    "Azure AI & API services",
    "Authorized account setup",
    "GPU infrastructure",
  ]) {
    await page
      .getByRole("textbox", { name: "Search products", exact: true })
      .fill(name);
    await expect(page.locator(".product-card")).toHaveCount(0);
  }
  await page
    .getByRole("button", { name: "Search products", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Search the marketplace" });
  const search = dialog.getByRole("textbox", {
    name: "Search the marketplace",
  });
  for (const name of [
    "AWS cloud compute",
    "Azure AI & API services",
    "Authorized account setup",
    "GPU infrastructure",
  ]) {
    await search.fill(name);
    await expect(dialog.getByRole("link")).toHaveCount(0);
  }
  await search.fill("AWS vCPU Accounts");
  await expect(
    dialog.getByRole("link", { name: /AWS vCPU Accounts/ }),
  ).toHaveCount(1);
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const slug of retired) expect(xml).not.toContain(productPath(slug));
  expect((await request.get("/products/gpu-infrastructure/")).status()).toBe(
    404,
  );
});

test("retired aliases reach approved replacements with and without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const redirects = {
    "aws-cloud-compute": "aws-vcpu-accounts",
    "azure-ai-api": "azure-gpt-ai-accounts",
    "authorized-cloud-setup": "azure-accounts",
  };
  for (const javaScriptEnabled of [true, false]) {
    const context = await browser.newContext({ javaScriptEnabled });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const [old, replacement] of Object.entries(redirects)) {
        await page.goto(`${baseURL}/products/${old}/`);
        await expect(page).toHaveURL(`${baseURL}${productPath(replacement)}`);
        await expect(page.locator("h1")).toHaveText(
          products.find((p) => p.slug === replacement)!.name,
        );
        await page.waitForLoadState("networkidle");
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }
});

test("persisted retired cart and comparison entries are discarded without changing approved selections", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "saphry-request-v1",
      JSON.stringify([
        { slug: "aws-cloud-compute", variation: "general", quantity: 1 },
        { slug: "azure-ai-api", variation: "api", quantity: 1 },
        { slug: "authorized-cloud-setup", variation: "setup", quantity: 1 },
        { slug: "gpu-infrastructure", variation: "training", quantity: 1 },
        { slug: "aws-vcpu-accounts", variation: "option-04", quantity: 2 },
      ]),
    );
    localStorage.setItem(
      "saphry-compare",
      JSON.stringify([
        "aws-cloud-compute",
        "azure-ai-api",
        "authorized-cloud-setup",
        "gpu-infrastructure",
        "aws-vcpu-accounts",
      ]),
    );
  });
  await page.goto("/cart/", { waitUntil: "networkidle" });
  await expect(page.locator(".cart-line")).toHaveCount(1);
  await expect(
    page.getByText("AWS 64vCPUs accounts", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("$110 each · $220", { exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem("saphry-request-v1")!),
      ),
    )
    .toEqual([
      { slug: "aws-vcpu-accounts", variation: "option-04", quantity: 2 },
    ]);
  await page.goto("/compare-cloud-service-prices/", {
    waitUntil: "networkidle",
  });
  await expect(page.locator(".comparison-table")).toContainText(
    "AWS vCPU Accounts",
  );
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("saphry-compare")!)),
    )
    .toEqual(["aws-vcpu-accounts"]);
});
