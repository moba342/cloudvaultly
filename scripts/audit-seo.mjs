import fs from "node:fs";
import { generateMasterKeywordReports } from "./master-keyword-reports.mjs";
import { auditSEO } from "../lib/seo-audit.mjs";
const report = auditSEO();
fs.mkdirSync("docs/seo", { recursive: true });
fs.writeFileSync("docs/seo/audit.json", JSON.stringify(report, null, 2) + "\n");
const summary = report.summary;
fs.writeFileSync(
  "docs/seo/audit.md",
  `# SEO validation report\n\n${summary.totalIndexablePages} indexable pages; ${summary.totalProductPages} product pages.\n\nPrimary coverage: ${summary.pagesWithPrimaryKeywords}/${summary.totalIndexablePages}. Secondary coverage: ${summary.pagesWithSecondaryKeywords}/${summary.totalIndexablePages}. Semantic coverage: ${summary.pagesWithSemanticKeywords}/${summary.totalIndexablePages}.\n\nDuplicate primary assignments: ${summary.duplicatePrimaryKeywords.length}. Duplicate titles: ${summary.duplicateTitles.length}. Duplicate descriptions: ${summary.duplicateDescriptions.length}.\n\n${summary.cannibalizationAssessment}\n\n${summary.transactionalStatus}\n\n${summary.scope}\n\nSee [audit.json](audit.json) for every URL, keyword, previous title, updated metadata, H1, structured-data presence and missing terms.\n\nErrors: ${report.errors.length}\n${report.errors.map((e) => `- ${e}`).join("\n")}\n`,
);
console.log(JSON.stringify({ summary, errors: report.errors }, null, 2));
if (report.errors.length) process.exitCode = 1;

const master = await generateMasterKeywordReports();
console.log(JSON.stringify(master.summary, null, 2));
if (master.errors.length) process.exitCode = 1;
