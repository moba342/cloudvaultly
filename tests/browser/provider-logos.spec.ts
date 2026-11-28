import { test, expect } from "@playwright/test";
import manifest from "../../public/assets/logos/manifest.json" with { type: "json" };

test("provider initials are replaced by sourced logos in cards and category navigation", async ({
  page,
}) => {
  await page.goto("/cloud-service-pricing/", { waitUntil: "networkidle" });
  for (const id of [
    "digital-ocean",
    "hetzner",
    "kamatera",
    "linode",
    "oracle-cloud",
    "ovhcloud",
    "upcloud",
    "heroku",
    "vultr",
  ]) {
    const asset = manifest.providers.find((p) => p.id === id)!.asset!;
    const card = page.locator(
      `.premium-product-card[data-product="${id === "digital-ocean" ? "digital-ocean-accounts" : id === "heroku" ? "heroku-cloud-accounts" : id === "vultr" ? "vultr-cloud-accounts" : id + "-accounts"}"]`,
    );
    const logo = card.locator(`[data-provider-logo="${id}"] img`);
    await expect(logo).toHaveAttribute("src", asset);
    await logo.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        logo.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    const categoryLogo = page.locator(
      `.catalog-tabs [data-provider-logo="${id}"] img`,
    );
    await categoryLogo.scrollIntoViewIfNeeded();
    await expect(categoryLogo).toHaveAttribute("src", asset);
    await expect
      .poll(() =>
        categoryLogo.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  const doLogo = page.locator(
    '.catalog-tabs [data-provider-logo="digital-ocean"]',
  );
  await expect(doLogo).toHaveCSS("color-scheme", "light");
});
