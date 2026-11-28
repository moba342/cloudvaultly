import { productPath } from "../lib/routes.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
const master = JSON.parse(
  readFileSync("data/internal/master-catalog.json", "utf8"),
);
const pending = master.records.filter(
  (r) => r.publicationStatus === "internal-only",
);
test("master reconciliation contains all 90 stable records with integer USD prices", () => {
  assert.equal(master.records.length, 90);
  assert.equal(new Set(master.records.map((r) => r.id)).size, 90);
  assert.equal(
    master.records.filter(
      (r) => r.publicationStatus === "existing-storefront-listing",
    ).length,
    68,
  );
  assert.equal(pending.length, 22);
  for (const record of master.records) {
    assert.equal(record.currency, "USD");
    assert.ok(Number.isSafeInteger(record.priceCents) && record.priceCents > 0);
    assert.equal(record.salesEligibility, "unverified");
  }
});
test("all 22 repository additions retain the exact Appendix B prices and provenance", () => {
  const expected = {
    "aws-1k-credit": 250,
    "gcp-400-credit": 70,
    "gcp-1k-credit": 199,
    "azure-1k-credit": 199,
    "azure-25k-credit": 1999,
    "do-close-port-25": 50,
    "do-open-port-3": 99,
    "do-open-port-10": 199,
    "do-open-port-25": 299,
    "vultr-300-credit": 99,
    "oracle-new": 40,
    "oracle-old": 90,
    "oracle-upgraded": 130,
    "alibaba-personal": 50,
    "alibaba-business": 90,
    "hetzner-5-server": 45,
    "hetzner-10-server": 90,
    "hetzner-25-server": 190,
    "hetzner-100-server": 999,
    "hetzner-old": 180,
    "atlantic-free-trial": 50,
    "atlantic-port25-open": 199,
  };
  assert.deepEqual(
    Object.fromEntries(pending.map((r) => [r.id, r.priceCents])),
    Object.fromEntries(
      Object.entries(expected).map(([id, price]) => [id, price * 100]),
    ),
  );
  for (const r of pending) {
    assert.equal(r.source.commit, "a55e3011144e3879d21855e44e32e29ad83d8f2a");
    assert.equal(r.source.file, "lib/products.ts");
    assert.ok(r.sourceClaims.description);
    assert.ok(Array.isArray(r.sourceClaims.features));
    assert.equal(r.variationId, null);
  }
});
test("pending records and internal master data are absent from the public build", () => {
  assert.ok(existsSync("out/index.html"), "Run npm run build first");
  assert.equal(existsSync("out/data/internal/master-catalog.json"), false);
  function walk(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
  }
  const files = walk("out").filter((f) => /\.(html|js|json|txt)$/.test(f));
  const text = files.map((f) => readFileSync(f, "utf8")).join("\n");
  for (const r of pending) {
    assert.equal(existsSync(`out${productPath(r.id)}index.html`), false);
    assert.ok(
      !text.includes(r.id),
      `Internal record leaked into public output: ${r.id}`,
    );
  }
});
