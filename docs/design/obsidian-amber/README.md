GATE: OFF (no active full-site skill build).

# Obsidian Amber product cards

The owner-supplied card CSS and image guide this component update. Homepage Hero, header/footer, surrounding sections, Configuration Studio variation cards, catalog commercial data, SEO metadata and original illustration files are preserved. The full-site design skill's unrelated layout recipes are outside the requested scope; production browser tests provide the component and regression checks.

## Shared implementation

- `components/product-card.tsx` and `product-card.module.css` render every full card in homepage/catalog/provider grids and related products.
- `home-product-card.tsx` preserves its import API as an alias; `catalog.tsx` re-exports the shared card.
- Dark obsidian gradient, amber borders and finite hover glow, integrated responsive illustrations, catalog-derived descriptions/specification badges, prominent USD prices and aligned full-width buttons follow the supplied reference.
- Card-specific colors remain scoped. The rest of the site's tokens and typography are unchanged. Reduced motion disables lifts, transitions and border animation.

## Commerce and factual content

Multi-variation Add to Cart navigates to the original product URL at `#configurations` without adding a default item. Selection and the existing add action remain on the individual product page. Single-variation cards add only that exact catalog option. Quote-only offerings remain unpriced; starting amounts derive from actual variation prices. Comparison remains available.

Availability is unverified because no authoritative inventory evidence is connected. Existing genuine AWS/Azure/Google Cloud/IBM marks are retained; unresolved providers retain neutral name/initial fallbacks, including a separate SES identity. No invented stock, authorizations, partnerships, delivery guarantees or speculative reference prices/specifications are shown.

## Verification

See `desktop.png` and `mobile.png` for actual rendered cards. Browser checks cover exact catalog prices, absence of dropdowns, configuration-before-cart behavior, related/provider cards, responsive 3/2/1-column grids (desktop remains three columns even at 1600px and 1920px), aligned button positions, keyboard controls and reduced motion. Existing image and product-info DOM hooks are preserved for regression tests. No tests are skipped and no assertions are weakened to hide failures.

Final checks (2026-11-28): strict TypeScript passed; production build passed; SEO audit passed with no errors; 28 unit tests and 54 browser tests passed, with zero failures or skipped tests. Formatting and diff whitespace checks passed. No application dependencies were added. Production publication follows the automatic workflow in AGENTS.md, without a local commit.
