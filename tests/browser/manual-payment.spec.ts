import { test, expect } from "@playwright/test";

test("configured BEP-20 wallet is explicit and inactive without verified checkout infrastructure", async ({
  page,
}) => {
  for (const width of [1440, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/products/buy-aws-ec2-setup/", {
      waitUntil: "networkidle",
    });
    const buys = page.getByRole("button", { name: "Buy Now", exact: true });
    for (const button of await buys.all()) await expect(button).toBeDisabled();
    await page
      .getByRole("button", {
        name: "Add selected configuration to cart",
        exact: true,
      })
      .click();
    await page.goto("/checkout/", { waitUntil: "networkidle" });
    const method = page.getByRole("region", {
      name: "USDT (BEP-20) receiving configuration",
    });
    await expect(method).toHaveAttribute("data-payment-active", "false");
    const wallet = method.getByRole("textbox", {
      name: "USDT BEP-20 receiving address",
    });
    await expect(wallet).toHaveValue(
      "0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6",
    );
    await expect(wallet).toHaveAttribute("readonly", "");
    await expect(method).toContainText("BNB Smart Chain (BEP-20)");
    await expect(method).toContainText("Payment activation is pending");
    await expect(method).toContainText("no USD-to-USDT payment quote");
    await expect(
      page.getByRole("button", {
        name: /Confirm payment|Pay with USDT|Payment successful/i,
      }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});
