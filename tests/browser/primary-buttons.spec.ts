import { test, expect } from "@playwright/test";

test("primary buttons show the supplied corner and drawer interaction without changing navigation", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const primary = page.locator("#next-build .btn.primary");
  const secondary = page.locator("#next-build .btn.secondary");
  await expect(primary).toHaveAccessibleName("Browse products");
  await expect(primary).toHaveAttribute("href", "/cloud-service-pricing/");
  await expect(primary).toHaveCSS("border-radius", "16px");
  expect(
    await primary.evaluate(
      (el) => getComputedStyle(el, "::before").backgroundImage,
    ),
  ).toContain("linear-gradient");
  expect(
    await secondary.evaluate((el) => getComputedStyle(el, "::before").content),
  ).toBe("none");
  await expect(primary).toHaveCSS("opacity", "1");
  await primary.hover();
  await expect
    .poll(() =>
      primary.evaluate((el) => getComputedStyle(el, "::after").opacity),
    )
    .toBe("1");
  const bounds = await primary.boundingBox();
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  await primary.screenshot({
    path: "shots/primary-buttons/desktop-hover.png",
    animations: "disabled",
  });
  await page.mouse.move(0, 0);
  await primary.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(primary).toBeFocused();
  await expect
    .poll(() =>
      primary.evaluate((el) => getComputedStyle(el, "::after").opacity),
    )
    .toBe("1");
  await primary.press("Enter");
  await expect(page).toHaveURL(/\/cloud-service-pricing\/$/);
});

test("primary button decoration supports reduced motion and narrow product actions", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const card = page.locator(".marketplace-section .product-card").first();
  const button = card.getByRole("button", { name: /Add .* to cart/ });
  await button.hover();
  await expect(button).toHaveCSS("transform", "none");
  expect(
    await button.evaluate(
      (el) => getComputedStyle(el, "::after").transitionDuration,
    ),
  ).toBe("0s");
  expect(
    await button.evaluate((el) => getComputedStyle(el, "::before").transform),
  ).toBe("none");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await card.screenshot({
    path: "shots/primary-buttons/mobile-reduced-motion.png",
    animations: "disabled",
  });
  await button.click();
  await expect(page).toHaveURL(/\/products\/[^/]+\/#configurations$/);
  await expect(page.getByRole("radio").first()).toBeVisible();
});
