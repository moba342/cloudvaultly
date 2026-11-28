import test from "node:test";
import assert from "node:assert/strict";
import { auditSEO } from "../lib/seo-audit.mjs";

test("every indexable export has unique, relevant SEO metadata and rendered keyword coverage", () => {
  const report = auditSEO();
  assert.deepEqual(report.errors, []);
  assert.equal(report.summary.keywordCoveragePercent, 100);
  assert.equal(report.summary.totalProductPages, 20);
});
