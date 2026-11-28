# Master keyword implementation

This refresh extends the initial SEO rollout using the owner's 410-keyword attachment. It changes source metadata and introductory copy, not just recommendations.

## Coverage and reports

- 41 indexable pages, each with one distinct primary and three master-list secondary terms; the schema permits 3–6.
- 20 published product groups and 72 published variations; all exact catalog names, IDs, technical specifications and prices remain unchanged.
- 13 existing provider pages and 16 category-filter states analyzed. Filters and variation fragments share their parent canonical instead of becoming duplicate indexable pages.
- 22 internal-only records appear as publication-blocked report rows, without public routes or keyword assignments.
- All 410 source terms have an explicit disposition. 106 are mapped to relevant research copy or matching configuration labels. The other 304 are deferred or excluded: 55 authorization-dependent sales phrases, 198 lacking verified service/content scope, 38 lacking program/model/service evidence, 10 unsupported offerings and three unrelated brand/domain terms.

[KEYWORD-MAPPING.csv](../../KEYWORD-MAPPING.csv) contains 593 page, category, variation and master-keyword rows. [PRODUCT-SEO-REPORT.csv](../../PRODUCT-SEO-REPORT.csv) contains 114 product, public-variation and internal-pending rows. Regenerate both with `npm run test:seo` after building. The full source inventory remains outside browser imports at `data/internal/seo-master-keywords.json`.

Verbatim catalog names are retained as derived primary targets where replacing them with a master phrase would rename or misrepresent a product. Exact master terms are integrated naturally in introductory copy. Shared secondary topics are intentional; no primary target or indexable title/description is duplicated. Configuration-label matches normalize vCPU unit spacing/plurals and are labeled as such, rather than reported as verbatim copy insertion.

## Actual source changes

`lib/site-origin.ts` supplies https://cloudvaultly.com for canonicals, sitemap, Open Graph, metadata base and structured data. A deliberately stale www environment value was supplied during build verification; emitted canonical URLs still use the apex. The Vercel production environment value was updated to match. Stable existing URL slugs remain unchanged.

Product introductions now use the relevant master research terms. Product-name H2 specifications and FAQ H3 headings, meaningful illustration alt text, and stable variation fragments improve page semantics without changing card styles, responsive grids, animations or controls. Master catalog data and variation descriptions are unchanged. Existing product-name links remain descriptive rather than stuffed with extra keywords.

Account/credit/API resale authorization is not inferred from keyword wording. No buy-now, for-sale, model-entitlement or guaranteed-credit claims were added. The unconnected payment and inventory systems remain explicitly unconnected. See the [AWS credit terms](https://aws.amazon.com/awscredits/) and [customer agreement](https://aws.amazon.com/agreement/) for examples of provider restrictions; other provider scopes still require evidence.

## Validation and limits

TypeScript, the production build, technical SEO audit, 24 unit tests and 52 browser tests passed. Automated report tests verify all master terms, every public variation ID/name/price, product H1/H2/H3 coverage, actual image alt text, and blocked internal records. Browser tests check all indexable page metadata/content and apex canonical/Open Graph URLs, plus existing marketplace functionality and responsive layouts.

[Master review](master-keyword-review.json) records each term's status and newly assigned master terms per page. [Audit](audit.json) reports zero missing assigned terms and zero duplicate primaries, titles or descriptions. Coverage measures source/rendered content, not rankings, demand or actual Google index status. Search cannibalization still requires Search Console query/landing-page evidence. Reports do not establish provider authorization.

No local commit was created.
