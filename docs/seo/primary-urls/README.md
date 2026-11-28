# Primary keyword URL migration

The three owner-supplied files are retained here as editorial proposals and a URL migration specification. They are not evidence of service scope, provider authorization, stock or connected payments.

## Implemented

- 41 canonical indexable pages, including 20 products and 13 provider landing pages.
- 38 published legacy paths migrated, plus three retired-product redirects flattened directly to final destinations (41 redirect sources total).
- 19 proposed aliases were not published: local exports were absent and live requests returned 404. No redirects or placeholder pages were created for them.
- Separate public URL mapping (`data/seo-routes.json`) and unchanged catalog/cart IDs. Existing saved selections remain valid.
- Final canonical URLs throughout navigation, cards, search, breadcrumbs, cart/comparison links, structured data, Open Graph and sitemap. Query filters canonicalize to the catalog.
- Actual HTTP 308 redirects configured for Vercel and mirrored locally, with query strings and browser fragments preserved. Noindex alias exports are offline fallbacks, not a substitute for HTTP redirects.
- CloudVaultly metadata branding; Organization/WebSite, CollectionPage, existing Service and BreadcrumbList data without fabricated Offers.
- Supplied titles, descriptions, H1, introductory copy and section text on six core pages, two support pages and two existing quote-only services. Additional individually written context incorporates their assigned secondary terms naturally. Utility/legal metadata imported; existing noindex rules retained. Checkout was absent from the supplied inventory and remains noindex.

## Held editorial content

18 account-product and 13 provider drafts describe customer-owned setup/integration services. Existing catalog configurations must not be silently relabeled. Their supplied URLs are implemented, while existing truthful research metadata and descriptions remain active pending owner confirmation of actual scope. `publication-status.json` and `PAGE-STATUS.csv` identify all 31 held drafts. No inventory, payment or provider authorization is inferred from the requested keywords.

`data/seo-primary-urls.json` retains the full proposed strategy. Only approved active strategy is rendered from `data/seo-keywords.json`. Preserve catalog names, exact prices, IDs, technical labels and variation descriptions when approving future editorial changes. Confirming prose does not itself enable sales.

## Validation

Run `npx tsc --noEmit`, `npm run build`, `npm run test:seo`, `npm run test:urls`, `npm test` and `npm run test:browser`. See `technical-audit.json`, `PAGE-STATUS.csv`, the main SEO reports and tests for actual coverage. Technical success does not mean the 31 held commercial drafts have been activated. Search Console verification/submission and real search cannibalization analysis need authorized account access; no indexing or ranking guarantee is made.

The local production wrapper uses the existing `serve` package's handler. It intercepts migration redirects because the package CLI drops query strings; production Vercel uses edge redirects. No new dependency or hosting architecture was introduced.

## Measured homepage Lighthouse results

Local production export, Lighthouse 13.6.0, isolated runs on 2026-11-28: mobile performance 92, desktop performance 100; accessibility, best practices and SEO 100 on both. Raw reports are `lighthouse-mobile.json` and `lighthouse-desktop.json`. These are homepage lab measurements, not all-page field performance or ranking evidence.

## Hosting normalization correction

Initial live testing identified a Next.js priority slash rule that ran before Vercel migration rules, producing a two-hop redirect for legacy URLs without a slash. Disable that framework rule with `skipTrailingSlashRedirect`, retain trailing-slash exports, and explicitly normalize the 46 canonical/utility non-slash paths after the 41 legacy route mappings. The local server mirrors that ordering and preserves queries. Audit the built routes manifest and real production responses rather than assuming local static serving reproduces framework hosting behavior.
