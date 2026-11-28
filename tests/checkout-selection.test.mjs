import test from "node:test";
import assert from "node:assert/strict";
import { checkoutSelection } from "../lib/checkout-selection.mjs";
import { addLine, consumeLines } from "../lib/request.mjs";
const catalog = [
  {
    slug: "compute",
    variations: [
      { id: "small", priceCents: 1500 },
      { id: "large", priceCents: 2500 },
      { id: "quote" },
    ],
  },
];
const cart = [
  { slug: "compute", variation: "small", quantity: 7 },
  { slug: "compute", variation: "large", quantity: 2 },
];
test("Buy Now uses exactly the selected variation and quantity, leaving the full cart unchanged", () => {
  const result = checkoutSelection(
    "buy=compute&variation=small&quantity=3",
    cart,
    catalog,
  );
  assert.equal(result.mode, "buy-now");
  assert.deepEqual(result.lines, [
    { slug: "compute", variation: "small", quantity: 3 },
  ]);
  assert.equal(cart[0].quantity, 7);
  assert.equal(cart[1].quantity, 2);
  assert.deepEqual(checkoutSelection("paid=true", cart, catalog).lines, cart);
});
test("invalid Buy Now links never silently purchase cart items or unpriced services", () => {
  for (const query of [
    "buy=compute",
    "buy=compute&variation=small&quantity=0",
    "buy=compute&variation=small&quantity=100",
    "buy=compute&variation=small&quantity=2.5",
    "buy=compute&variation=missing&quantity=2",
    "buy=compute&variation=quote&quantity=2",
    "buy=compute&variation=small&quantity=2&quantity=3",
    "variation=small&quantity=1",
  ]) {
    const selection = checkoutSelection(query, cart, catalog);
    assert.equal(selection.mode, "buy-now");
    assert.deepEqual(selection.lines, []);
    assert.ok(selection.error);
  }
});
test("Add to Cart adds an explicit quantity atomically, preserving distinct configurations", () => {
  assert.deepEqual(
    addLine(cart, { slug: "compute", variation: "small", quantity: 3 }),
    [{ ...cart[0], quantity: 10 }, cart[1]],
  );
  assert.deepEqual(
    addLine([], { slug: "compute", variation: "small", quantity: 3 }),
    [{ slug: "compute", variation: "small", quantity: 3 }],
  );
  for (const quantity of [0, -1, 100, 1.1, NaN])
    assert.deepEqual(
      addLine(cart, { slug: "compute", variation: "small", quantity }),
      cart,
    );
});
test("cart checkout consumes only submitted quantities, preserving concurrent additions and other products", () => {
  assert.deepEqual(
    consumeLines(cart, [{ slug: "compute", variation: "small", quantity: 3 }]),
    [{ ...cart[0], quantity: 4 }, cart[1]],
  );
  assert.deepEqual(consumeLines(cart, cart), []);
  assert.deepEqual(
    consumeLines(cart, [{ slug: "missing", variation: "small", quantity: 1 }]),
    cart,
  );
});
