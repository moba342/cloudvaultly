import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
const manifest = JSON.parse(
  fs.readFileSync("docs/assets/product-branding.json", "utf8"),
);
test("published product illustrations are unique and responsive exports exist", () => {
  assert.equal(manifest.products.length, 20);
  const hashes = new Set();
  for (const product of manifest.products) {
    const image = fs.readFileSync("public" + product.image);
    hashes.add(crypto.createHash("sha256").update(image).digest("hex"));
    for (const width of [320, 480])
      assert.ok(
        fs.statSync(
          `public/assets/products/studio/${product.slug}-${width}.webp`,
        ).size > 0,
      );
  }
  assert.equal(hashes.size, 20);
});
test("unresolved provider identities do not masquerade as official logos", () => {
  const logos = JSON.parse(
    fs.readFileSync("public/assets/logos/manifest.json", "utf8"),
  );
  assert.equal(logos.providers.length, 16);
  for (const provider of logos.providers) {
    assert.equal(provider.endorsement, false);
    if (provider.asset) assert.ok(fs.existsSync("public" + provider.asset));
    else
      assert.equal(
        provider.status,
        "text-reference-only-pending-cleared-asset",
      );
  }
});
