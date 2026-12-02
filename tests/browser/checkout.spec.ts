import { test, expect } from "@playwright/test";
import { STORAGE_KEY } from "../../lib/request.mjs";
import { products } from "../../lib/catalog";
const aws = products.find((p) => p.slug === "aws-vcpu-accounts")!;
const selected = aws.variations.find((v) => v.priceCents === 11000)!;
async function seed(page: import("@playwright/test").Page, quote = false) {
  await page.addInitScript(
    ({ key, slug, id, quote }) => {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(
        key,
        JSON.stringify([
          { slug, variation: id, quantity: 2 },
          ...(quote
            ? [{ slug: "cloud-hosting", variation: "website", quantity: 1 }]
            : []),
        ]),
      );
    },
    { key: STORAGE_KEY, slug: aws.slug, id: selected.id, quote },
  );
  await page.goto("/checkout/", { waitUntil: "networkidle" });
}
for (const width of [1440, 1024, 820, 768, 390, 320])
  test(`checkout pricing, quantity and confirmation stay accurate at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await seed(page);
    await expect(page.locator("h1")).toHaveText("Checkout");
    await expect(page.getByTestId("checkout-subtotal")).toHaveText("$220");
    // The supplied checkout stylesheet must preserve CloudVaultly branding and
    // show the whole receiving address without an oversized textarea or clipping.
    const wallet = page.getByRole("textbox", {
      name: "USDT BEP20 receiving address",
      exact: true,
    });
    await expect(wallet).toHaveValue(
      "0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6",
    );
    const appearance = await wallet.evaluate((element) => {
      const style = getComputedStyle(document.documentElement);
      return {
        accent: style.getPropertyValue("--accent").trim(),
        bg: getComputedStyle(document.body).backgroundColor,
        font: getComputedStyle(document.body).fontFamily,
        height: element.getBoundingClientRect().height,
        fits: element.scrollHeight <= element.clientHeight + 2,
        rows: element instanceof HTMLTextAreaElement ? element.rows : null,
      };
    });
    expect(appearance.accent).toBe("#ff7e00");
    expect(appearance.bg).toBe("rgb(0, 0, 0)");
    expect(appearance.font).toContain("Outfit");
    expect(appearance.rows).toBe(1);
    expect(appearance.height).toBeGreaterThanOrEqual(48);
    expect(appearance.height).toBeLessThanOrEqual(100);
    expect(appearance.fits).toBe(true);
    await page
      .getByRole("button", {
        name: "Increase AWS vCPU Accounts checkout quantity",
        exact: true,
      })
      .click();
    await expect(page.getByTestId("checkout-subtotal")).toHaveText("$330");
    await expect(
      page.getByRole("button", { name: "Place order", exact: true }),
    ).toBeDisabled();
    await expect(page.locator("[data-order-status]")).toHaveAttribute(
      "data-order-status",
      "not-placed",
    );
    await expect(page.locator("[data-payment-status]")).toHaveAttribute(
      "data-payment-status",
      "not-collected",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `shots/checkout/${width}.png`,
      fullPage: true,
    });
    await page.goto("/cart/");
    await expect(
      page.locator('.quantity-control [aria-label="Quantity 3"]'),
    ).toHaveText("3");
  });
test("draft preparation preserves cart and cannot claim order or payment success", async ({
  page,
}) => {
  await seed(page);
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await page.getByRole("textbox", { name: "Full name" }).fill("Checkout Buyer");
  await page
    .getByRole("textbox", { name: "Email address" })
    .fill("buyer@example.com");
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download quote request", exact: true })
    .click();
  expect((await download).suggestedFilename()).toBe(
    "cloudvaultly-quote-request.txt",
  );
  await expect(
    page.getByRole("heading", { name: "Your request draft is ready" }),
  ).toBeVisible();
  await expect(page.locator("[data-order-status]")).toContainText(
    "No order placed",
  );
  await expect(page.locator("[data-order-status]")).toContainText("Not issued");
  await expect(
    page.getByRole("button", { name: "Place order", exact: true }),
  ).toBeDisabled();
  expect(posts).toEqual([]);
  const saved = await page.evaluate(
    (key) => JSON.stringify(localStorage.getItem(key)),
    STORAGE_KEY,
  );
  expect(saved).not.toContain("buyer@example.com");
  expect(saved).toContain(aws.slug);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your request draft is ready" }),
  ).toHaveCount(0);
  await expect(page.getByTestId("checkout-subtotal")).toHaveText("$220");
});
test("optional field errors are accessible, keep input and focus the first error", async ({
  page,
}) => {
  await seed(page);
  const name = page.getByRole("textbox", { name: "Full name" });
  const email = page.getByRole("textbox", { name: "Email address" });
  await name.fill("A");
  await email.fill("bad");
  await page.getByRole("button", { name: "Download quote request" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveValue("bad");
  await expect(page.locator("#error-email")).toBeVisible();
  await name.fill("");
  await email.fill("");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download quote request" }).click();
  await download;
});
test("quote-only selections are explicit and URL flags cannot forge confirmed orders", async ({
  page,
}) => {
  await seed(page, true);
  await expect(page.getByTestId("checkout-subtotal")).toHaveText(
    "$220 + quote",
  );
  await page.goto("/checkout/?paid=true&status=confirmed&order_id=made-up", {
    waitUntil: "networkidle",
  });
  await expect(page.locator("[data-order-status]")).toHaveAttribute(
    "data-order-status",
    "not-placed",
  );
  await expect(page.locator("[data-order-status]")).not.toContainText(
    "made-up",
  );
  await expect(page.locator("[data-order-status]")).toContainText(
    "No payment collected",
  );
});
test("empty checkout is useful, noindex and keyboard accessible under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/checkout/");
  await expect(
    page.getByRole("heading", { name: "Your checkout starts with a product" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Browse products", exact: true }),
  ).toHaveAttribute("href", "/cloud-service-pricing/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(
    page.getByRole("button", { name: "Place order", exact: true }),
  ).toHaveCount(0);
});

test("two variations of one product retain independent quantities and exact totals", async ({
  page,
}) => {
  const other = aws.variations.find((v) => v.priceCents === 3500)!;
  await page.addInitScript(
    ({ key, id, other }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify([
            { slug: "aws-vcpu-accounts", variation: id, quantity: 2 },
            { slug: "aws-vcpu-accounts", variation: other, quantity: 1 },
          ]),
        );
    },
    { key: STORAGE_KEY, id: selected.id, other: other.id },
  );
  await page.goto("/checkout/", { waitUntil: "networkidle" });
  await expect(page.getByTestId("checkout-subtotal")).toHaveText("$255");
  await page
    .getByRole("group", {
      name: `${aws.name} — ${selected.name} quantity`,
      exact: true,
    })
    .getByRole("button", { name: /Increase/ })
    .click();
  await expect(page.getByTestId("checkout-subtotal")).toHaveText("$365");
  await expect(
    page.getByRole("group", {
      name: `${aws.name} — ${other.name} quantity`,
      exact: true,
    }),
  ).toContainText("1");
});
