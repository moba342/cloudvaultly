import { productPath } from "../lib/routes.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { generateMasterKeywordReports } from "../scripts/master-keyword-reports.mjs";
import { loadPublicCatalog } from "../scripts/load-public-catalog.mjs";

function readCSV(file) {
  const rows = fs
    .readFileSync(file, "utf8")
    .trimEnd()
    .split(/\r?\n/)
    .map((line) =>
      [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((cell) =>
        cell[1].replaceAll('""', '"'),
      ),
    );
  const [columns, ...data] = rows;
  return data.map((cells) =>
    Object.fromEntries(columns.map((column, index) => [column, cells[index]])),
  );
}

test("master reports cover every keyword and preserve every exact product variation price", async () => {
  const result = await generateMasterKeywordReports();
  assert.deepEqual(result.errors, []);
  const source = JSON.parse(
    fs.readFileSync("data/internal/seo-master-keywords.json", "utf8"),
  );
  const database = JSON.parse(
    fs.readFileSync("data/seo-keywords.json", "utf8"),
  );
  const supplied = JSON.parse(
    fs.readFileSync("data/seo-primary-urls.json", "utf8"),
  ).pages.flatMap((p) => p.secondary);
  const mapping = readCSV("KEYWORD-MAPPING.csv"),
    report = readCSV("PRODUCT-SEO-REPORT.csv");
  assert.equal(result.summary.masterKeywords, 410);
  for (const keyword of source.keywords)
    assert.ok(
      mapping.some((row) => row.MasterKeyword === keyword),
      keyword,
    );
  const primary = database.pages.map((page) =>
    page.primaryKeyword.toLowerCase(),
  );
  assert.equal(new Set(primary).size, database.pages.length);
  for (const page of database.pages) {
    assert.ok(
      page.secondaryKeywords.length >= 3 && page.secondaryKeywords.length <= 6,
    );
    for (const keyword of page.secondaryKeywords)
      assert.ok(
        [...source.keywords, ...supplied].some(
          (word) => word.toLowerCase() === keyword.toLowerCase(),
        ),
        `${page.url}: ${keyword}`,
      );
    if (!page.manualEditorial)
      assert.ok(
        !/\b(buy|purchase|seller|for sale|GPU)\b|API key|buyawsaccountsai/i.test(
          [page.primaryKeyword, ...page.secondaryKeywords].join(" "),
        ),
        page.url,
      );
  }
  const { products } = await loadPublicCatalog();
  for (const product of products) {
    const parent = report.find(
      (row) => row.RecordType === "product" && row.ProductID === product.slug,
    );
    assert.equal(parent.KeywordStatus, "PASS");
    assert.equal(parent.H1MatchesStrategy, "true");
    if (
      !database.pages.find((page) => page.url === productPath(product.slug))
        .manualEditorial
    ) {
      assert.equal(parent.H2ContainsPrimary, "true");
      assert.equal(parent.H3ContainsPrimary, "true");
    }
    assert.equal(parent.ImageAlt, `${product.name} configuration illustration`);
    for (const variation of product.variations) {
      const row = report.find(
        (row) =>
          row.RecordType === "variation" &&
          row.ProductID === product.slug &&
          row.VariationID === variation.id,
      );
      assert.equal(row.VariationName, variation.name);
      assert.equal(
        row.PriceUSD,
        variation.priceCents === undefined
          ? "Quote required"
          : (variation.priceCents / 100).toFixed(2),
      );
      assert.equal(
        row.CanonicalURL,
        `https://cloudvaultly.com${productPath(product.slug)}`,
      );
      assert.equal(row.ConfigurationLabelPresent, "true");
      assert.equal(row.Indexable, "false");
    }
  }
  assert.equal(
    report.filter((row) => row.RecordType === "variation").length,
    72,
  );
  assert.equal(
    report.filter(
      (row) =>
        row.RecordType === "internal-pending" &&
        row.Indexable === "false" &&
        row.URL === "",
    ).length,
    22,
  );
});
