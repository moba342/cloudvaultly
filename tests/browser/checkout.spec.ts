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
    await page
      .getByRole("radio", { name: "BEP20 BNB Smart Chain", exact: true })
      .check();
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
    ).toHaveCount(0);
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
test("draft preparation preserves cart, keeps contact local and requires explicit Telegram send", async ({
  page,
}) => {
  await seed(page);
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(r.url());
  });
  await page.getByLabel("Your name", { exact: true }).fill("Checkout Buyer");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("buyer@example.com");
  await page
    .getByLabel("Phone number (optional)", { exact: true })
    .fill("+123456789");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Prepare order request", exact: true })
    .click();
  const draft = page.getByRole("textbox", {
    name: "Prepared order request",
    exact: true,
  });
  await expect(draft).toHaveValue(
    /ACCOUNT ORDER REQUEST[\s\S]*Total: \$220 USD/,
  );
  await expect(draft).toHaveValue(/This request is not proof of payment/);
  const link = page.getByRole("link", {
    name: "Open request in Telegram",
    exact: true,
  });
  const url = new URL((await link.getAttribute("href"))!);
  expect(url.origin + url.pathname).toBe("https://t.me/Benjmin_Martinez");
  expect(url.searchParams.get("text")).toBe(await draft.inputValue());
  expect(posts).toEqual([]);
  expect(
    await page.evaluate(() =>
      JSON.stringify({ ...localStorage, ...sessionStorage }),
    ),
  ).not.toContain("buyer@example.com");
  await expect(page.locator("[data-order-status]")).toContainText(
    "No order placed",
  );
  await page.reload();
  await expect(draft).toHaveCount(0);
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("");
  await expect(page.getByTestId("checkout-subtotal")).toHaveText("$220");
});
test("required fields and agreement prevent preparing incomplete requests", async ({
  page,
}) => {
  await seed(page);
  const submit = page.getByRole("button", {
    name: "Prepare order request",
    exact: true,
  });
  const name = page.getByLabel("Your name", { exact: true });
  await submit.click();
  await expect(name).toBeFocused();
  await name.fill("Buyer");
  const email = page.getByLabel("Email address", { exact: true });
  await email.fill("bad");
  await submit.click();
  await expect(email).toBeFocused();
  await email.fill("buyer@example.com");
  await submit.click();
  await expect(page.getByRole("checkbox")).toBeFocused();
  await expect(
    page.getByRole("textbox", { name: "Prepared order request", exact: true }),
  ).toHaveCount(0);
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

test("TXID checks send only catalog lines and invalidate results when amount, network or reference changes", async ({
  page,
}) => {
  await seed(page);
  await page.getByLabel("Your name", { exact: true }).fill("Private Buyer");
  await page
    .getByLabel("Email address", { exact: true })
    .fill("private@example.com");
  const txid = "a".repeat(64);
  const bodies: unknown[] = [];
  await page.route("**/api/payments/verify-transfer/", async (route) => {
    const body = route.request().postDataJSON();
    bodies.push(body);
    await route.fulfill({
      json: {
        network: body.network,
        txid: body.txid.toLowerCase(),
        receiver: "TG8xgXfm7UFoek1VTFZasvdC4fhus2M89j",
        expectedCents: 22000,
        checkedAt: "2026-12-03T00:00:00.000Z",
        status: "matched",
        received: "220",
        orderConfirmed: false,
      },
    });
  });
  const input = page.getByLabel(
    "Transaction hash (TXID) (optional before payment)",
    { exact: true },
  );
  await input.fill(txid);
  await page
    .getByRole("button", { name: "Verify payment", exact: true })
    .click();
  await expect(page.locator('[data-chain-status="matched"]')).toContainText(
    "not a confirmed paid order",
  );
  expect(bodies).toEqual([
    {
      network: "trc20",
      txid,
      lines: [{ slug: aws.slug, variation: selected.id, quantity: 2 }],
    },
  ]);
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Prepare order request", exact: true })
    .click();
  await expect(
    page.getByLabel("Prepared order request", { exact: true }),
  ).toHaveValue(/Blockchain check: matched at/);
  await page
    .getByRole("button", {
      name: "Increase AWS vCPU Accounts checkout quantity",
      exact: true,
    })
    .click();
  await expect(page.locator('[data-chain-status="unchecked"]')).toBeVisible();
  await expect(
    page.getByLabel("Prepared order request", { exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("radio", { name: "BEP20 BNB Smart Chain", exact: true })
    .check();
  await expect(
    page.getByLabel("USDT BEP20 receiving address", { exact: true }),
  ).toHaveValue("0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6");
  await expect(page.locator("[data-order-status]")).toContainText(
    "No order placed",
  );
});

test("unavailable blockchain service produces an accessible error and cannot claim payment", async ({
  page,
}) => {
  await seed(page);
  await page.route("**/api/payments/verify-transfer/", (r) =>
    r.fulfill({
      status: 503,
      json: {
        error:
          "Blockchain checking is temporarily unavailable. No payment has been verified.",
      },
    }),
  );
  await page
    .getByLabel("Transaction hash (TXID) (optional before payment)", {
      exact: true,
    })
    .fill("b".repeat(64));
  await page
    .getByRole("button", { name: "Verify payment", exact: true })
    .click();
  await expect(
    page
      .getByRole("region", { name: "Verify your payment", exact: true })
      .getByRole("alert"),
  ).toContainText("No payment has been verified");
  await expect(page.locator("[data-chain-status]")).toHaveAttribute(
    "data-chain-status",
    "unchecked",
  );
});

test("amount mismatches remain review-only and a late response cannot restore stale payment results", async ({
  page,
}) => {
  await seed(page);
  let release: () => void = () => {};
  let started: () => void = () => {};
  const ready = new Promise<void>((resolve) => {
    started = resolve;
  });
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  await page.route("**/api/payments/verify-transfer/", async (route) => {
    const body = route.request().postDataJSON();
    calls++;
    if (calls === 2) {
      started();
      await waiting;
    }
    await route
      .fulfill({
        json: {
          network: body.network,
          txid: body.txid,
          receiver: "TG8xgXfm7UFoek1VTFZasvdC4fhus2M89j",
          expectedCents: 22000,
          checkedAt: "2026-12-03T00:00:00.000Z",
          status: "amount_mismatch",
          received: "219",
          orderConfirmed: false,
        },
      })
      .catch(() => {});
  });
  const txid = page.getByLabel(
    "Transaction hash (TXID) (optional before payment)",
    { exact: true },
  );
  await txid.fill("a".repeat(64));
  await page
    .getByRole("button", { name: "Verify payment", exact: true })
    .click();
  await expect(
    page.locator('[data-chain-status="amount_mismatch"]'),
  ).toContainText("does not match");
  await txid.fill("b".repeat(64));
  await expect(page.locator('[data-chain-status="unchecked"]')).toBeVisible();
  await page
    .getByRole("button", { name: "Verify payment", exact: true })
    .click();
  await ready;
  await txid.fill("c".repeat(64));
  release();
  await expect(
    page.getByRole("button", { name: "Verify payment", exact: true }),
  ).toBeEnabled();
  await expect(page.locator("[data-chain-status]")).toHaveAttribute(
    "data-chain-status",
    "unchecked",
  );
  await expect(page.locator("[data-order-status]")).toContainText(
    "No payment collected",
  );
});

test("real transfer endpoint rejects cross-origin, malformed and unconfigured-network checks", async ({
  request,
}) => {
  const url = "/api/payments/verify-transfer/";
  const txid = "0x" + "a".repeat(64);
  const lines = [{ slug: aws.slug, variation: selected.id, quantity: 2 }];
  const foreign = await request.post(url, {
    headers: { Origin: "https://attacker.invalid" },
    data: { network: "bep20", txid, lines },
  });
  expect(foreign.status()).toBe(403);
  const origin =
    "http://127.0.0.1:" + (process.env.PLAYWRIGHT_TEST_PORT || "4178");
  const malformed = await request.post(url, {
    headers: { Origin: origin },
    data: { network: "trc20", txid: "bad", lines },
  });
  expect(malformed.status()).toBe(400);
  const disabled = await request.post(url, {
    headers: { Origin: origin },
    data: { network: "erc20", txid, lines },
  });
  expect(disabled.status()).toBe(409);
  expect(await disabled.text()).not.toContain("private@example.com");
});
