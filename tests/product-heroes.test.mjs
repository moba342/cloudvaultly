import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
import { loadPublicCatalog } from "../scripts/load-public-catalog.mjs";
const manifest = JSON.parse(
  fs.readFileSync("docs/assets/product-heroes/manifest.json", "utf8"),
);
test("hero image set covers exactly the published catalog without activating concept products", async () => {
  const { products } = await loadPublicCatalog();
  const published = manifest.assets.filter((x) => !x.private);
  assert.deepEqual(
    published.map((x) => x.slug).sort(),
    products.map((x) => x.slug).sort(),
  );
  for (const item of published) {
    assert.equal(item.features.length, 3);
    assert.ok(fs.existsSync("public" + item.image));
    assert.ok(fs.existsSync("public" + item.highResolution));
  }
  for (const item of manifest.assets.filter((x) => x.private)) {
    assert.ok(!products.some((p) => p.slug === item.slug));
    assert.ok(!fs.existsSync(`public/assets/products/${item.slug}.webp`));
    assert.ok(fs.existsSync(item.original));
  }
});
test("product hero exports maintain 3:2 proportions and verified claim boundaries", async () => {
  for (const item of manifest.assets) {
    const source = await sharp(item.original).metadata();
    assert.equal(source.width, 1536);
    assert.equal(source.height, 1024);
    if (!item.private) {
      for (const width of [320, 480, 768, 1536]) {
        const file =
          width === 1536
            ? "public" + item.highResolution
            : width === 768
              ? "public" + item.image
              : `public/assets/products/studio/${item.slug}-${width}.webp`;
        const exported = await sharp(file).metadata();
        assert.equal(exported.width, width);
        assert.equal(exported.height, Math.round((width * 2) / 3));
      }
    }
    assert.ok(
      item.features.every(
        (x) =>
          !/(verified delivery|fast delivery|in stock|warranty|official partner)/i.test(
            x,
          ),
      ),
    );
    assert.equal(
      item.availability,
      item.private
        ? "Concept only"
        : "Not embedded; controlled by centralized availability configuration",
    );
  }
});
