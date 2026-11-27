# Retired generic products

The owner explicitly retired four legacy service entries: `aws-cloud-compute`, `azure-ai-api`, `authorized-cloud-setup`, and `gpu-infrastructure`. They are removed from `lib/catalog.ts`, so discovery, provider/category counts, search, related products, comparisons, sitemap generation and product structured data no longer include them. The unused generic category list was removed; the 16 provider/product filters remain unchanged.

All 18 approved account products, 68 priced variations, exact prices, specifications and IDs remain byte-for-byte unchanged in `lib/account-catalog.ts`. The internal 90-record reconciliation is unchanged; pending records are not activated. The two other existing quote-only services were not named for removal and remain untouched. There are now 20 active product families and 72 configurations. Homepage metrics derive those counts automatically.

Three legacy URLs are redirect-only aliases:

- `/products/aws-cloud-compute/` → `/products/aws-vcpu-accounts/`
- `/products/azure-ai-api/` → `/products/azure-gpt-ai-accounts/`
- `/products/authorized-cloud-setup/` → `/products/azure-accounts/`

Because this deployment is a static export, these are immediate HTML meta-refresh redirects, not HTTP 301/308 responses. They work without JavaScript, declare the replacement canonical URL and noindex metadata, and render no product UI or structured data. They are excluded from the sitemap and all storefront links. `/products/gpu-infrastructure/` is not generated and returns 404: no approved GPU offering provides an equivalent replacement. Do not redirect GPU capacity to an unrelated AI account.

The homepage's generic category labels/process examples and provider/root SEO descriptions now reference actual account products. No card, variation, typography, palette, animation, header/footer or purchase-control styles changed. Existing persisted cart/comparison sanitizers discard retired IDs and retain valid account configurations; no automatic variation substitution is performed.

Validation covers production export links/assets, redirect metadata, removal from discovery/sitemap/related pages, no-JavaScript redirects, GPU 404 behavior, stale saved carts/comparisons, all confirmed account prices, and the existing responsive/animation/commerce suite. Browser tests previously using the removed AWS service now exercise approved AWS account variations; quote-only coverage uses the untouched cloud-hosting service.

Validation completed: `npx tsc --noEmit` passed; `npm run build` generated all 54 outputs without production/CSS import warnings; `npm test` passed 22 tests; `npm run test:browser` passed 38 tests with zero failures/skips. Targeted Prettier and `git diff --check` passed. A focused diff confirms approved account catalog/pricing/master data, product-detail design, card styling, shared navigation and animation sources are unchanged.
