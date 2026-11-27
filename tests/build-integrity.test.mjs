import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";

function files(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(path.join(root, entry.name))
      : [path.join(root, entry.name)],
  );
}

test("animation implementation and CSS are preserved byte for byte", () => {
  for (const [source, copy] of [
    ["public/assets/moments/lib.js", "lib/animations/vendor/helpers.mjs"],
    [
      "public/assets/moments/pinned-chapters/moment.js",
      "lib/animations/vendor/pinned-chapters.mjs",
    ],
    ["public/assets/motion/motion.js", "lib/animations/vendor/motion.mjs"],
    ["public/assets/motion/motion.css", "styles/animations/motion.css"],
    [
      "public/assets/moments/pinned-chapters/moment.css",
      "styles/animations/pinned-chapters.css",
    ],
  ])
    assert.deepEqual(readFileSync(copy), readFileSync(source), copy);
});

test("all repository stylesheets parse and put imports before regular rules", () => {
  const sheets = [
    "design-tokens.css",
    ...files("app"),
    ...files("styles"),
    ...files("public"),
  ].filter((file) => file.endsWith(".css"));
  for (const sheet of sheets) {
    const root = postcss.parse(readFileSync(sheet, "utf8"), { from: sheet });
    let regularRule = false;
    for (const node of root.nodes) {
      if (node.type === "comment") continue;
      if (node.type === "atrule" && node.name === "import") {
        assert.equal(
          regularRule,
          false,
          `${sheet}: @import after a regular rule`,
        );
      } else if (!(
        node.type === "atrule" &&
        (node.name === "charset" || (node.name === "layer" && !node.nodes))
      )) {
        regularRule = true;
      }
    }
  }
});

test("browser animation imports are literal source modules, with no resolution bypasses", () => {
  for (const file of ["components/home.tsx", "components/shell.tsx"]) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(
      source,
      /webpackIgnore|import\(\s*String\(|import\(["']\/assets\//,
    );
    assert.match(source, /import\(["']@\/lib\/animations\//);
  }
});

test("design token file is CSS rather than an HTML snippet", () => {
  const root = postcss.parse(readFileSync("design-tokens.css", "utf8"));
  assert.deepEqual(
    root.nodes
      .filter((node) => node.type !== "comment")
      .map((node) => (node.type === "rule" ? node.selector : node.type)),
    [":root"],
  );
});
