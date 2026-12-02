import { test, expect } from "@playwright/test";

test("live direct USDT wallet instructions use only configured addresses and never imply payment confirmation", async ({
  page,
}) => {
  for (const [index, width] of [1440, 820, 390, 320].entries()) {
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
      name: "USDT payment method",
    });
    await expect(
      method.getByRole("radio", { name: "TRC20 TRON", exact: true }),
    ).toBeChecked();
    await expect(method.getByRole("radio", { name: /ERC20/ })).toBeDisabled();
    await method
      .getByRole("radio", { name: "BEP20 BNB Smart Chain", exact: true })
      .check();
    await expect(method).toContainText("BNB Smart Chain");
    await expect(
      method.getByRole("textbox", { name: "USDT BEP20 receiving address" }),
    ).toHaveValue("0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6");
    await expect(method).toContainText(
      "Confirm this address and the final USDT amount with the seller",
    );
    await expect(
      page.getByRole("region", { name: "Verify your payment", exact: true }),
    ).toContainText(`${15 * (index + 1)}.00 USDT`);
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
