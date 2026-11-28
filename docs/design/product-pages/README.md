GATE: OFF (no active full-site skill build).

# Individual product pages — Obsidian Amber

The attached owner brief and screenshot define this product-page-only update. Every published product uses the same reusable template, without changing catalog identities, variations, integer-cent prices, original illustrations, provider-logo assets, metadata, routes, homepage, header/footer or commerce state logic.

## Layout and interaction

`configuration-studio.tsx` supplies the two-column 48/52 desktop hero (44px gap, 1440px maximum container), large responsive illustration, unique catalog-backed overview/FAQ, specifications, features, native original cloud infrastructure blueprint, service information and the existing three-column related product cards. Mobile stacks the image above information. Only genuine imagery is shown; there are no fabricated thumbnails, ratings or reviews.

`studio-configurator.tsx` shares variation and bounded quantity state across hero, selectable 3/2/1-column configuration grid, summary and sticky bar. Unit/total prices update instantly in integer USD cents. Quantity additions call the existing cart store for the selected variation; quote-only options stay unpriced. Existing radio names/IDs and legacy add-action accessibility hooks remain intact. New visible controls use Add to Cart and Buy Now.

`product-experience.tsx` provides finite image/editorial motion and sticky accessible section links with active indicators. Reduced motion rests all decorative effects; content remains server-rendered without scripts. `studio.module.css` scopes the supplied obsidian/amber palette, borders, surfaces and responsive rules to individual product pages.

## Eligibility and SEO

No authoritative stock/authorization records or payment integration are connected. Availability is therefore unverified and all Buy Now controls remain disabled by the existing eligibility guard. Cart additions remain local service requests, not successful orders. No payment, verification, delivery-time or stock claims are invented. Existing truthful Service structured data is preserved; purchasable Offers are not fabricated for unavailable services.

## Checks and regression handling

Screenshots are actual desktop/mobile renders. Tests cover all published variation prices and IDs, hero positioning, quantity multiplication, quote-only totals, cart quantity, radio keyboard controls, sticky summary, comparison, SEO, responsive layout and reduced motion. The mobile ambient pseudo-element is constrained to the hero bounds to prevent a 4px horizontal overflow. A navigation test's lazy-asset cancellation race is synchronized by completing real image decoding before leaving SPA routes; strict console/hydration/asset assertions remain intact. The former no-Buy-Now assertion is replaced by disabled-eligibility assertions for the newly requested visible controls, without bypassing authorization.

Validation (2026-11-28): strict TypeScript, production build, SEO audit and all 28 unit tests passed. The complete 57-test browser suite passed; header navigation also passed its three-viewport recheck after route-image synchronization. No test is skipped, no error filter was added, and no dependencies were installed. Publishing uses the existing GitHub/Vercel workflow with no local commit. Buy Now remains disabled pending authoritative eligibility/inventory and a real payment backend.
