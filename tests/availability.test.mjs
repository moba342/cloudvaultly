import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  getAvailability,
  canOrderQuantity,
  availabilityOffers,
} from "../lib/availability.ts";
import { purchaseEligibility } from "../lib/product-configuration.mjs";
import { loadPublicCatalog } from "../scripts/load-public-catalog.mjs";
const config = (record, status = null) => ({
  version: 1,
  products: {
    example: { status, limitedStockThreshold: 3, variations: { a: record } },
  },
});
test("all published variation availability is centrally represented without invented stock", async () => {
  const { products } = await loadPublicCatalog();
  const data = JSON.parse(fs.readFileSync("data/product-availability.json"));
  assert.deepEqual(
    Object.keys(data.products).sort(),
    products.map((p) => p.slug).sort(),
  );
  for (const p of products) {
    assert.deepEqual(
      Object.keys(data.products[p.slug].variations).sort(),
      p.variations.map((v) => v.id).sort(),
    );
    assert.equal(getAvailability(p.slug).status, "available-to-order");
    assert.equal(getAvailability(p.slug).quantity, null);
    for (const v of p.variations) {
      assert.equal(getAvailability(p.slug, v.id).label, "Available to Order");
      assert.equal(getAvailability(p.slug, v.id).quantity, null);
    }
  }
});
test("public statuses follow actual quantities, overrides and order permissions", () => {
  for (const [record, status, schema] of [
    [{ quantity: 8 }, "in-stock", "InStock"],
    [{ quantity: 2 }, "limited-stock", "LimitedAvailability"],
    [{ quantity: 0 }, "out-of-stock", "OutOfStock"],
    [
      { status: "available-to-order", quantity: 0 },
      "available-to-order",
      "BackOrder",
    ],
  ]) {
    const a = getAvailability("example", "a", config(record));
    assert.equal(a.status, status);
    assert.equal(a.schemaAvailability, `https://schema.org/${schema}`);
  }
  assert.equal(
    getAvailability("example", "a", config({ status: "inherit" }, "in-stock"))
      .status,
    "in-stock",
  );
  assert.equal(
    getAvailability("example", "a", config({ status: null }, "in-stock")).known,
    false,
  );
  assert.equal(
    getAvailability(
      "example",
      "a",
      config({ status: "out-of-stock", quantity: 9 }),
    ).orderable,
    false,
  );
  for (const record of [
    { quantity: -1 },
    { quantity: 1.5 },
    { status: "invalid" },
    { status: "in-stock", expiresAt: "2020-01-01" },
    { status: "in-stock", expiresAt: "invalid" },
    {},
  ])
    assert.equal(getAvailability("example", "a", config(record)).known, false);
  const a = getAvailability("example", "a", config({ quantity: 2 }));
  assert.equal(canOrderQuantity(a, 2), true);
  assert.equal(canOrderQuantity(a, 3), false);
  assert.equal(canOrderQuantity(a, 0), false);
  assert.equal(canOrderQuantity(getAvailability("missing"), 1), false);
});
test("product aggregation never labels an unknown variation as sold out", () => {
  const db = config({ quantity: 0 });
  db.products.example.variations.b = { status: null };
  assert.equal(getAvailability("example", undefined, db).known, false);
  db.products.example.variations.b = { quantity: 0 };
  assert.equal(
    getAvailability("example", undefined, db).status,
    "out-of-stock",
  );
  db.products.example.variations.b = { quantity: 10 };
  assert.equal(getAvailability("example", undefined, db).status, "in-stock");
});
test("schema and purchasing require connected checkout and current independent authorization", () => {
  const product = {
    slug: "example",
    variations: [{ id: "a", name: "Example", priceCents: 1500 }],
  };
  const options = {
    checkoutReady: true,
    origin: "https://cloudvaultly.com",
    configuration: config({ quantity: 8 }),
    verifications: {
      a: {
        evidenceReference: "fixture",
        expiresAt: "2099-01-01",
        authorized: true,
        eligible: true,
      },
    },
  };
  assert.equal(
    availabilityOffers(product, { ...options, checkoutReady: false }).length,
    0,
  );
  assert.equal(
    availabilityOffers(product, { ...options, verifications: {} }).length,
    0,
  );
  const [offer] = availabilityOffers(product, options);
  assert.equal(offer.price, "15.00");
  assert.equal(offer.availability, "https://schema.org/InStock");
  assert.equal(
    availabilityOffers(product, { ...options, configuration: config({}) })
      .length,
    0,
  );
  const verification = {
    ...options.verifications.a,
    availability: "available",
    quantityAvailable: 8,
  };
  assert.equal(
    purchaseEligibility({
      priceCents: 1500,
      checkoutReady: true,
      verification,
      catalogAvailability: getAvailability(
        "example",
        "a",
        config({ quantity: 0 }),
      ),
    }).allowed,
    false,
  );
  assert.equal(
    purchaseEligibility({
      priceCents: 1500,
      checkoutReady: true,
      verification,
      catalogAvailability: getAvailability(
        "example",
        "a",
        config({ quantity: 8 }),
      ),
    }).allowed,
    true,
  );
});
