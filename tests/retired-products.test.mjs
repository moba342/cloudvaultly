import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const redirects = {
  "aws-cloud-compute": "aws-vcpu-accounts",
  "azure-ai-api": "azure-gpt-ai-accounts",
  "authorized-cloud-setup": "azure-accounts",
};
const retired = [...Object.keys(redirects), "gpu-infrastructure"];

test("retired product aliases redirect without product UI or indexable product metadata", () => {
  for (const [slug, replacement] of Object.entries(redirects)) {
    const html = readFileSync(`out/products/${slug}/index.html`, "utf8");
    assert.match(
      html,
      new RegExp(
        `<meta http-equiv="refresh" content="0;url=/products/${replacement}/"`,
      ),
    );
    assert.match(html, /name="robots" content="noindex, follow"/);
    assert.match(
      html,
      new RegExp(
        `<link rel="canonical" href="[^\"]*/products/${replacement}/"`,
      ),
    );
    assert.ok(!html.includes("application/ld+json"));
    assert.ok(!html.includes('data-testid="configuration-grid"'));
    assert.ok(existsSync(`out/products/${replacement}/index.html`));
  }
  assert.equal(existsSync("out/products/gpu-infrastructure/index.html"), false);
});

test("retired products are absent from sitemap and active storefront links", () => {
  const sitemap = readFileSync("out/sitemap.xml", "utf8");
  const activePages = [
    "out/index.html",
    "out/catalog/index.html",
    "out/categories/index.html",
    "out/compare/index.html",
    ...readdirSync("out/products")
      .filter((p) => !retired.includes(p))
      .map((p) => `out/products/${p}/index.html`),
    ...readdirSync("out/providers")
      .filter(
        (p) =>
          p !== "index.html" && existsSync(`out/providers/${p}/index.html`),
      )
      .map((p) => `out/providers/${p}/index.html`),
  ];
  for (const slug of retired) {
    assert.ok(!sitemap.includes(`/products/${slug}/`));
    for (const page of activePages)
      assert.ok(
        !readFileSync(page, "utf8").includes(`/products/${slug}/`),
        `${page} links to retired ${slug}`,
      );
  }
});
