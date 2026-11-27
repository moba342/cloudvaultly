import test from "node:test";
import assert from "node:assert/strict";
import { addLine, cleanLines, lineKey } from "../lib/request.mjs";
const catalog = [
  { slug: "compute", variations: [{ id: "general" }, { id: "memory" }] },
];
test("same variation increments while other variations remain separate", () => {
  let lines = addLine([], { slug: "compute", variation: "general" });
  lines = addLine(lines, { slug: "compute", variation: "general" });
  lines = addLine(lines, { slug: "compute", variation: "memory" });
  assert.equal(lines.length, 2);
  assert.equal(lines[0].quantity, 2);
  assert.notEqual(lineKey("compute", "general"), lineKey("compute", "memory"));
});
test("quantities stop at the maximum", () => {
  assert.equal(
    addLine([{ slug: "compute", variation: "general", quantity: 99 }], {
      slug: "compute",
      variation: "general",
    })[0].quantity,
    99,
  );
});
test("persisted data rejects unknown products, variations, and invalid quantities", () => {
  assert.deepEqual(
    cleanLines(
      [
        { slug: "compute", variation: "general", quantity: 2 },
        { slug: "compute", variation: "fake", quantity: 1 },
        { slug: "fake", variation: "general", quantity: 1 },
        { slug: "compute", variation: "memory", quantity: -1 },
        { slug: "compute", variation: "memory", quantity: 1.5 },
        null,
      ],
      catalog,
    ),
    [{ slug: "compute", variation: "general", quantity: 2 }],
  );
});
test("malformed storage is safe and unknown fields are discarded", () => {
  assert.deepEqual(cleanLines({ items: [] }, catalog), []);
  assert.deepEqual(
    cleanLines(
      [
        {
          slug: "compute",
          variation: "general",
          quantity: 1,
          price: 0,
          admin: true,
        },
      ],
      catalog,
    ),
    [{ slug: "compute", variation: "general", quantity: 1 }],
  );
});

test("duplicate persisted configurations merge with a bounded quantity", () => {
  assert.deepEqual(
    cleanLines(
      [
        { slug: "compute", variation: "general", quantity: 70 },
        { slug: "compute", variation: "general", quantity: 70 },
        { slug: "compute", variation: "memory", quantity: 2 },
      ],
      catalog,
    ),
    [
      { slug: "compute", variation: "general", quantity: 99 },
      { slug: "compute", variation: "memory", quantity: 2 },
    ],
  );
});
