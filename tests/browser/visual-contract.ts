import type { Page } from "@playwright/test";

export const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 820, height: 1180 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

export async function captureVisualContract(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    document.querySelector('[data-moment-mounted="1"]'),
  );
  return page.evaluate(() => {
    const selectors = [
      ".site-header",
      ".marketplace-section",
      ".product-card",
      "#marketplace-value",
      "#marketplace-benefits",
      "#catalog-at-a-glance",
      "#provider-reach",
      "#marketplace-trust",
      "#home-faq",
      "#next-build",
      ".site-footer",
    ];
    return Object.fromEntries(
      selectors.map((selector) => {
        const element = document.querySelector(selector);
        if (!element)
          throw new Error(`Missing visual contract element: ${selector}`);
        const bounds = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const quarter = (n: number) => Math.round(n * 4) / 4;
        return [
          selector,
          {
            x: quarter(bounds.x),
            y: quarter(bounds.y + scrollY),
            width: quarter(bounds.width),
            height: quarter(bounds.height),
            color: style.color,
            background: style.backgroundColor,
            fontFamily: style.fontFamily,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            borderRadius: style.borderRadius,
            display: style.display,
            gridTemplateColumns: style.gridTemplateColumns,
          },
        ];
      }),
    );
  });
}
