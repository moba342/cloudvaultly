import { test as base, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { captureVisualContract, viewports } from "./visual-contract";

const test = base.extend<{ runtimeAudit: void }>({
  runtimeAudit: [
    async ({ page }, use) => {
      const failures: string[] = [];
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type()))
          failures.push(`${message.type()}: ${message.text()}`);
      });
      page.on("requestfailed", (request) =>
        failures.push(`${request.url()}: ${request.failure()?.errorText}`),
      );
      page.on("response", (response) => {
        if (response.status() >= 400)
          failures.push(`${response.status()}: ${response.url()}`);
      });
      await use();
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
  test(`preserves the original layout at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    const baseline = JSON.parse(
      readFileSync("tests/fixtures/visual-baseline.json", "utf8"),
    );
    expect(layoutOnly(await captureVisualContract(page))).toEqual(
      layoutOnly(baseline[viewport.width]),
    );
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(0, 0, 0)",
    );
    await expect(page.locator(".hero .btn.primary")).toHaveCSS(
      "background-color",
      "rgb(255, 126, 0)",
    );
    await expect(page.locator(".hero .btn.primary")).toHaveCSS(
      "color",
      "rgb(0, 0, 0)",
    );
    await expect(page.locator(".product-card").first()).toHaveCSS(
      "border-radius",
      "32px",
    );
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
    await page.locator('header a[href="/catalog/"]').click();
    await expect(page).toHaveURL(/\/catalog\/$/);
    await page
      .getByRole("banner")
      .getByRole("link", { name: "Saphry home", exact: true })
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
    .locator('nav[aria-label="Main navigation"] a[href="/catalog/"]')
    .click();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  await page.getByRole("button", { name: "Search services" }).click();
  const dialog = page.getByRole("dialog", { name: "Search the marketplace" });
  await expect(dialog).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search the marketplace" })
    .fill("AWS cloud compute");
  await dialog.getByRole("link", { name: /AWS cloud compute/ }).click();
  await page.getByText("Compute focused", { exact: true }).click();
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Compare service", exact: true })
    .first()
    .click();
  await page.getByText("General purpose", { exact: true }).first().click();
  await page
    .getByRole("button", { name: "Add to request", exact: true })
    .click();
  await page.locator('header a[href="/cart/"]').click();
  await expect(page.locator(".cart-line")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Increase AWS cloud compute quantity" })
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
  await page.getByRole("checkbox").check();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download quote request" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("saphry-quote-request.txt");
  const file = await download.path();
  expect(file).not.toBeNull();
  if (!file) throw new Error("Quote download file missing");
  expect(readFileSync(file, "utf8")).toContain("Compute focused / Quantity: 2");
  await page.goto("/compare/", { waitUntil: "networkidle" });
  await expect(page.locator(".comparison-table")).toContainText(
    "AWS cloud compute",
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
