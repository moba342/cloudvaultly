# Individual product pages: Configuration Studio

The product route now renders a full-width, configuration-first studio. Metadata,
JSON-LD, static parameters, product slugs, catalog records, prices, variation IDs,
pricing rules, request storage, and all shared website components are unchanged.

## Page structure

A compact identity banner precedes the complete configuration gallery. The gallery
uses three columns above 1100px, two above 580px, and one on smaller screens.
A selected-configuration summary follows, then a semantic comparison table,
existing technical specifications, service information, native FAQ disclosures,
and related products ranked by provider and category.

The small viewport-bottom request summary appears after configuration interaction while the studio is on screen,
unless the full summary or the existing footer is visible. Safe-area
insets and end padding keep the final content and footer reachable. Reduced
motion disables hover movement and selection transitions.

## Data and purchasing

`lib/product-configuration.mjs` extracts only explicit strings from existing
configuration names for display. It never supplies missing quantities, regions,
models, guarantees, or numeric TPM. Unknown fields remain unspecified. Listed
attributes are not represented as independently verified entitlements.

The catalog has no authorization, eligibility, verified inventory, or validated
payment integration. Product pages therefore state that confirmation is required
and disable purchasing. The existing **Add to request** action remains available
and continues to generate local request drafts through the existing cart.

The eligibility helper requires current documented verification, authorization,
eligibility, sufficient stock, a valid price, and connected checkout. Its result
is informational: a future order backend must independently validate every order.
No real offering is marked verified by this implementation. Valid verification
records used in unit tests are test fixtures only.

## Assets and scope

Banner images reuse the original image-model artwork. Responsive 320px and 480px
WebP derivatives live in `public/assets/products/studio/`. Its `manifest.json`
records source paths, dimensions, and file sizes; original prompts remain in
`public/assets/products/manifest.json`. Existing artwork is unchanged.

All new page styling is in `components/product/studio.module.css`. The homepage,
header, footer, shared product cards, global CSS, vendor animations, catalog,
cart, checkout, comparison page, and provider pages are unchanged.

## Validation

Run `npm run typecheck`, `npm run build`, `npm test`, and
`npm run test:browser`. Added checks cover eligibility gates, exact label
extraction, all catalog selections and prices, six responsive widths (320–1440px),
keyboard controls, sticky summary behavior, server-rendered content, reduced
motion, original illustration loading, and client navigation state. Existing
homepage layout and commerce assertions remain enforced. The original mobile
configuration test now locates its radio control explicitly because the new
comparison table correctly repeats the configuration name.

This implementation is local for owner review; do not commit or deploy it without
explicit approval.
