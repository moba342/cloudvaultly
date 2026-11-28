import { test, expect } from "@playwright/test";

test("live direct USDT wallet instructions use only configured addresses and never imply payment confirmation", async ({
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
      name: "Direct USDT payment",
    });
    await expect(method).toHaveAttribute("data-payment-active", "manual");
    await expect(method).toHaveAttribute("data-live-payments", "true");
    await expect(method).toContainText("BNB Smart Chain (BEP-20)");
    await expect(
      method.getByRole("textbox", { name: "USDT BEP20 receiving address" }),
    ).toHaveValue("0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6");
    await expect(method).toContainText("Payment is checked manually");
    await expect(method).toContainText("$15 order requires 15 USDT");
    await expect(method).not.toContainText("NOWPayments");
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
