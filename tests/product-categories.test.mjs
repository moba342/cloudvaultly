import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
test("public category metadata stays synchronized with the master without publishing pending records", () => {
  assert.match(
    execFileSync(
      process.execPath,
      ["scripts/sync-product-categories.mjs", "--check"],
      { encoding: "utf8" },
    ),
    /16 product categories/,
  );
  const categories = JSON.parse(
    readFileSync("data/product-categories.json", "utf8"),
  );
  assert.equal(categories.length, 16);
  assert.equal(new Set(categories.map((c) => c.id)).size, 16);
  for (const category of categories)
    assert.deepEqual(Object.keys(category).sort(), ["icon", "id", "label"]);
  assert.equal(categories.find((c) => c.id === "amazon-ses").icon, "aws");
});
