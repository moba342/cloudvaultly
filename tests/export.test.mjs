import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve("out");
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
}
const htmls = fs.existsSync(root)
  ? walk(root).filter((f) => f.endsWith(".html"))
  : [];
test("all user-facing route targets and local assets exist in the export", () => {
  assert.ok(htmls.length >= 20, "run npm run build first");
  const missing = [];
  for (const f of htmls) {
    const html = fs.readFileSync(f, "utf8");
    for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
      const target = decodeURI(m[1].split("?")[0]);
      const file = path.join(root, target);
      if (!fs.existsSync(file) && !fs.existsSync(path.join(file, "index.html")))
        missing.push(`${path.relative(root, f)} -> ${target}`);
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});
test("service pages contain structured data without unapproved prices", () => {
  for (const dir of fs.readdirSync(path.join(root, "products"))) {
    if (
      ["aws-cloud-compute", "azure-ai-api", "authorized-cloud-setup"].includes(
        dir,
      )
    )
      continue; // Redirect-only aliases are asserted separately.
    const f = path.join(root, "products", dir, "index.html");
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, "utf8");
    if (/name="robots" content="noindex/.test(html)) continue;
    const m = html.match(
      /<script type="application\/ld\+json">(.*?)<\/script>/,
    );
    assert.ok(m, f);
    const data = JSON.parse(m[1]);
    assert.equal(data["@type"], "Service");
    assert.ok(data.name);
    assert.equal(data.offers, undefined);
  }
});
test("checkout and order pages are excluded from indexing", () => {
  for (const route of ["cart", "checkout", "orders"])
    assert.match(
      fs.readFileSync(path.join(root, route, "index.html"), "utf8"),
      /name="robots" content="noindex, nofollow"/,
    );
});
