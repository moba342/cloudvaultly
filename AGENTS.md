# Repository Guidelines

## Project Structure & Module Organization

Next.js App Router marketplace with TypeScript, Tailwind CSS, Framer Motion, and Phosphor Icons. Routes: `app/`; UI: `components/`; catalog/state: `lib/`; animations: `lib/animations/`; animation CSS: `styles/animations/`; static assets: `public/`; tests: `tests/`; design and verification notes: `docs/`.

## Build, Test, and Development Commands

Use Node.js 22.13 or newer (Node.js 24 is recommended for the native TypeScript report loader) and the committed npm lockfile.

- `npm ci`: install locked dependencies.
- `npm run dev`: start the local development server.
- `npm run build`: build the Next.js production runtime and copy pre-rendered inspection artifacts to `out/`.
- `npm run typecheck`: check strict TypeScript types.
- `npm run start`: serve the real Next.js production runtime with canonical redirects.
- `npm run test:browser`: run Playwright production checks.
- `npm test`: run state and exported-route tests after building.

Set `NEXT_PUBLIC_SITE_URL` to the production origin when building canonical URLs and the sitemap. Never commit secrets or local environment files.

## Coding Style & Naming Conventions

Use two-space indentation, strict TypeScript, and descriptive names. Export components in PascalCase; use kebab-case URL slugs such as `buy-aws-ec2-setup` and keep catalog IDs unchanged. Prefer Server Components for routes and metadata; limit Client Components to interactive interfaces. Keep one catalog source and central design tokens in `app/globals.css`. Run `npm run format` to apply Prettier. No standalone lint configuration is installed.

## Iconography

Phosphor is the project standard for UI icons. Use the already installed `@phosphor-icons/react` package for all new icons; do not introduce new Lucide imports or another UI icon library. Migrate existing Lucide icons to their Phosphor equivalents when updating a component, without unrelated visual changes.

Use named imports such as `import { ShoppingCart } from "@phosphor-icons/react"` in Client Components. Server Components must use `@phosphor-icons/react/ssr`. Prefer `weight="regular"` and preserve existing icon sizes, colors, alignment, animations, and accessible control labels. Mark decorative icons `aria-hidden="true"`; give icon-only controls accessible names. Keep authentic cloud-provider logos and product illustrations unchanged. Avoid namespace imports.

## Product Assets & Pricing

Product illustrations live in [`public/assets/products/`](public/assets/products/), served at `/assets/products/`. Keep generated artwork and its prompt manifest together. Use original image-model illustrations matching `DESIGN.md`; preserve the hero and authentic provider marks. New providers use neutral initials until official artwork is supplied. Owner-supplied account configurations are in `lib/account-catalog.ts`; store USD prices in integer cents and calculate totals through `lib/pricing.ts`. Keep unpriced services quote-only; do not represent listed credits, quotas, or model labels as verified guarantees.

## Testing Guidelines

Run `tests/*.test.mjs` with Node and `tests/browser/*.spec.ts` with Playwright. Cover state transitions, invalid persisted data, variation identity, and quantity limits. Verify changed purchase flows, responsive layouts, focus, and reduced motion. No coverage threshold is configured.

## Commit & Pull Request Guidelines

There is no established project Git history yet. Use short imperative subjects, for example `Add provider filtering`. Pull requests should state the behavior changed, validation performed, unresolved integrations, and linked issues. Include desktop and mobile screenshots for visual changes.

## Commerce & Agent Instructions

Apply design-taste-frontend while respecting explicit owner direction. Use `DESIGN.md` as a visual reference; preserve existing layout and motion unless the owner explicitly requests changes. Preserve authentic provider marks and independent-marketplace disclosures. Never fabricate prices, inventory, partnerships, credit approvals, or successful payments. Downloaded requests are local drafts. Connect approved pricing, server-side order validation, payment webhooks, and real support channels before enabling transactions. Preserve `.openai/hosting.json` identity when publishing with Sites.

## Direct Purchasing Workflow

Direct purchasing is the default for future brands: select a product and variation, Buy Now or Add to Cart, checkout, secure payment, then verified order confirmation and tracking. Eligible, available, fixed-price offerings must not require a quote, manual approval, or support contact. Preserve catalog prices and IDs. Never turn an unpriced service into a free item.

Connect authoritative inventory and provider-authorization records before enabling purchase actions. Reserve stock and validate prices, quantities, eligibility, taxes, and service scope on the server. Use a real payment processor; verify signed webhooks and process them idempotently. A redirect, client flag, or downloaded draft is not proof of payment. Authorize access to order tracking and keep credentials server-side. Missing integrations must remain explicitly unavailable, never simulated.

Collect only required checkout information. Show concise purchase, delivery, cancellation/refund, and provider disclosures at checkout. Remove standalone policies only after confirming jurisdictional, contractual, and processor requirements; retain the privacy notice and mandatory protections. Do not change homepage or product-page designs to alter the purchase flow. Run type checking, production build, unit tests, browser tests, and real processor sandbox tests before claiming direct purchasing works.

## Master Catalog Reconciliation

The 90-record account reconciliation is in `data/internal/master-catalog.json`: 68 owner-confirmed priced variations plus 22 repository additions from Appendix B of the supplied `AGENTS (1).md`. Exact prices, source IDs, and source specifications are retained. The two retained quote-only service groups (cloud hosting and IBM cloud credit consulting) remain outside this account-record count. Four generic service groups were explicitly retired by the owner. The runtime catalog is still `lib/catalog.ts` and `lib/account-catalog.ts`; do not create a second editable storefront catalog.

The 22 additions are explicitly internal and not cleared for publication. Never import the internal reconciliation into client components, public assets, product routes, or the sitemap. Source claims are not verified inventory, provider authorization, entitlements, or delivery guarantees. Activate an entry only after documented publication clearance and real eligibility/inventory verification; preserve its recorded identity and price. See `docs/launch-reconciliation.md` for the reconciliation and outstanding launch integrations.

## Product Category Navigation

Use All Products followed by AWS, Microsoft Azure, Google Cloud, DigitalOcean, Hetzner, Kamatera, Linode, Oracle Cloud, OVHcloud, Amazon SES, UpCloud, IBM Cloud, Heroku, Vultr, Alibaba Cloud, and Atlantic Cloud. Generate public category identity metadata with `node scripts/sync-product-categories.mjs` from the internal master; this exports labels and icons only, never pending product records. Run the script with `--check` to detect drift.

Use `lib/product-categories.ts` for category membership, published product counts, labels, and search matching throughout each brand. Amazon SES belongs to its own category and is excluded from AWS category results. Preserve existing catalog technical classifications and IDs; do not rewrite commercial data to change storefront navigation. Empty categories must show a truthful empty state until publication is cleared. All Products shows every published product. Keep the existing category button styling, orange selection, reduced-motion support, and horizontal scrolling without page overflow. Category URLs use stable IDs such as `/cloud-service-pricing/?category=amazon-ses` and support direct links and browser navigation. The hero remains unchanged.

## Homepage & Customer Proof

The homepage uses the existing palette and hero motion with a product-led, long-form section flow. Homepage-specific cards select exact catalog variations and add through the existing store; do not alter catalog data or product-detail layouts for presentation changes. Keep payment and availability claims accurate.

Keep six role-specific testimonial drafts in `data/internal/testimonial-drafts.json`, never imported into public code. Publish only approved, permission-backed customer copy in `data/testimonials.json`; `lib/testimonials.ts` filters public entries. Ratings need supplied evidence; verified badges need independent verification. Until then, show factual marketplace benefits under the requested customer-proof heading. Never invent identities, quotes, ratings, inventory, delivery or uptime figures.


## Retired Generic Services

Never recreate AWS Cloud Compute (`aws-cloud-compute`), Azure AI & API Services (`azure-ai-api`), Authorized Account Setup (`authorized-cloud-setup`), or GPU Infrastructure (`gpu-infrastructure`) as products, category filters, duplicate detail pages, SEO entries or recommendations. Keep approved AWS vCPU, AWS Bedrock, Azure GPT AI and other master account products unchanged. Public categories come only from the shared product-category system, not the removed legacy service-category list.

`lib/product-redirects.ts` retains only redirects to approved replacements: AWS Cloud Compute → AWS vCPU Accounts; Azure AI & API Services → Azure GPT AI Accounts; Authorized Account Setup → Azure Accounts. Vercel emits direct HTTP 308 redirects to current canonical replacements. The static export retains noindex meta-refresh fallbacks with canonical replacement URLs, without product UI or service structured data. GPU Infrastructure has no equivalent approved offering and returns 404; never misrepresent AI access as GPU capacity. Redirect aliases stay out of the sitemap, search and catalog. Persisted cart/comparison entries for deleted products must be discarded while valid account selections remain unchanged.

## Current Homepage Hero

The owner requested a new text-led dark Hero before the existing product collection. Keep the original orange/cyan palette, typography and branding. Use a factual badge, left-aligned keyword-relevant H1 and description, Browse Products linking to the collection, View Catalog linking to /cloud-service-pricing/, restrained finite entrance/particle motion and a three-column service-information band. No large server illustration. Never fabricate delivery averages, uptime, replacement terms or purchase eligibility. Respect reduced motion and render all content without JavaScript. The collection title is h2. Preserve all other homepage sections.

## Mandatory Page-Level SEO

Maintain `data/seo-keywords.json` as the reusable editorial strategy for every indexable URL: unique primary keyword, 3–6 secondary terms, 5–10 semantic terms, relevant long-tail/commercial/buying terms, intent, title, description, H1 and opening paragraph. Use `lib/seo.ts` for unique canonical, Open Graph and Twitter metadata. Map keywords naturally to real rendered content; do not keyword-stuff or invent facts. Preserve catalog identity, prices, technical specifications, URLs, product-page layouts and variation copy. Buy-now, for-sale and availability claims require verified authorization, inventory and connected purchasing. Keyword assignments are not search-volume evidence or ranking guarantees.

Cart, checkout, order tracking, policies and retired aliases remain noindex and outside the sitemap. Category query filters canonicalize to /cloud-service-pricing/ and do not create duplicate indexable pages. Run `npm run test:seo` after each production build and inspect `docs/seo/audit.json` for rendered primary/secondary/semantic coverage, duplicate metadata, canonicals and missing strategies. Review actual cannibalization using Search Console when available. Run TypeScript, production build, unit tests and browser tests before publishing. No local commits without explicit approval.

## Master Keyword List & Canonical Domain

Use `data/internal/seo-master-keywords.json` as the owner-supplied keyword inventory; never import deferred sales terms or other brands into public UI. Map supported pricing, comparison and configuration-research terms in `data/seo-keywords.json`. Keep each indexable page's primary unique; preserve catalog-derived primary names where a verbatim master phrase would rename or misrepresent a product. Do not claim authorization from a keyword list. Account/credit/API resale, unsupported GPU offerings, guaranteed credits and unrelated brands must be explicitly deferred or excluded in reports.

`lib/site-origin.ts` defines https://cloudvaultly.com as this brand's only canonical origin, including sitemap, Open Graph and structured data. Never emit www canonicals, even when a stale environment value exists. Use the approved primary-URL mapping while preserving catalog IDs; variation fragments are not new indexable pages. Generate root `KEYWORD-MAPPING.csv` and `PRODUCT-SEO-REPORT.csv` with `npm run test:seo`: include every master keyword's disposition, all published pages/categories and every published product variation with actual IDs/prices. Keep pending internal products out of public pages and source catalog unchanged.

## CloudVaultly Brand Assets

Use the original Aperture Core identity in `public/assets/branding/`: full-color header wordmark, platinum footer wordmark and compact/monochrome marks. Browser SVG, transparent PNG sizes and multi-resolution ICO live in `public/assets/icons/`; root `/icon.svg` and `/favicon.ico` are compatibility aliases. Wordmark lettering is outlined from the existing Outfit 600 face, so production SVGs need no font downloads. Keep SVG proportions and clear space; never replace the custom mark with a stock cloud, lock or UI icon. Header/footer logo slots retain their existing dimensions. See `docs/branding/README.md` and `docs/branding/concepts.png`. Regenerate SVGs with `scripts/create-branding.py` (fonttools/brotli tooling) and PNG/ICO exports with `node scripts/export-branding.mjs` (existing Sharp).

## Provider & Product Artwork

Use `public/assets/logos/` for retained authentic provider SVG assets and their provenance manifest; never redraw platform trademarks with AI. Missing or uncleared logos use plain provider names/initials, not invented marks. Logo availability does not establish brand permission, authorization to sell, partnership or endorsement. Preserve independent-marketplace disclosures.

All 20 published groups have unique 3:2 product hero images in `public/assets/products/`, with 320/480-pixel responsive exports in `studio/`. Keep image-model artwork separate from deterministic platform-label overlays. Previous illustration sources remain in `docs/assets/originals/`; current high-resolution hero sources and prompts are in `docs/assets/product-heroes/`; `docs/assets/product-branding.json` maps each group, provider and export. Regenerate with `node scripts/export-product-art.mjs`. Provider landing art may reuse the corresponding approved product illustration; reserve `public/assets/providers/` for provider-specific assets and document their provenance. Do not publish pending master catalog records or change prices, IDs, variations, layouts or purchase eligibility during asset work.

## Orange Orbit Product Hero Images

Use the reference-inspired dark rounded-panel template: orange ambient halo, central provider identity tile, subtle orbital rings, three catalog-backed floating feature pills and a concise information strip. Keep black/graphite/orange/cyan colors unchanged. Use retained genuine SVG marks as separate layers; unresolved logos use plain provider names, never fabricated official artwork. Do not bake unverified stock, delivery speed, warranties, verification or partnership claims into images.

`docs/assets/product-heroes/manifest.json` contains prompts, source images and publication status; `PRODUCT-IMAGE-MAPPING.csv` maps every published group. Regenerate with `node scripts/export-product-heroes.mjs`. Export 1536-pixel WebP in `public/assets/products/heroes/`, 768-pixel main images and 320/480-pixel variants in `studio/`. Keep existing image URLs where possible. Alibaba/Atlantic concepts remain private documentation assets until actual product publication is cleared. Validate actual export dimensions, complete public catalog coverage, private-concept exclusion, TypeScript, production build, SEO, unit tests and browser tests before publishing. Asset updates must not alter catalog commercial data or page layouts.

## Production Publishing Approval

The latest owner instruction requires approval before deployment or a live charge. Pushing to the connected production branch can trigger deployment, so obtain approval before a release push as well. Preserve the no-local-commit rule. The established targets remain `moba342/cloudvaultly`, branch `saphry-marketplace`, and Vercel `mo-ba2/cloudvaultly-ki83` at https://cloudvaultly.com. Complete source changes and validation before requesting release approval. Never force-push, rewrite history, upload secrets, or activate uncleared products.

## Repository & Asset Downloads

These links track the current published source branch (`saphry-marketplace`). The complete ZIP includes repository source, documentation and committed assets; dependencies, build output, ignored files and environment secrets are excluded.

- [Download all repository files (ZIP)](https://github.com/moba342/cloudvaultly/archive/refs/heads/saphry-marketplace.zip)
- [Browse every repository file](https://github.com/moba342/cloudvaultly/tree/saphry-marketplace)
- [Download AGENTS.md](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/AGENTS.md)
- [Download all published product hero images (WebP ZIP)](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/docs/assets/product-heroes/cloudvaultly-product-heroes-web.zip)
- [Download CloudVaultly brand assets (ZIP)](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/docs/branding/cloudvaultly-brand-assets.zip)
- [Download product image mapping (CSV)](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/docs/assets/product-heroes/PRODUCT-IMAGE-MAPPING.csv)
- [Download keyword mapping (CSV)](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/KEYWORD-MAPPING.csv)
- [Download product SEO report (CSV)](https://raw.githubusercontent.com/moba342/cloudvaultly/saphry-marketplace/PRODUCT-SEO-REPORT.csv)

Original high-resolution product PNGs are included in the complete repository ZIP under `docs/assets/product-heroes/`; optimized storefront assets are under `public/assets/products/`. Keep these links current when changing the repository or production branch. Documentation-only concepts remain excluded from storefront publication even when included in the repository download. Private repositories require an authorized GitHub login.

## Obsidian Amber Product Cards

Use `components/product-card.tsx` and its scoped CSS module for every full product card: homepage, catalog, provider listings and related products. Keep compact search/cart/comparison rows and the All Products animation showcase appropriate to their existing layouts. Follow the supplied Obsidian Amber reference: obsidian gradient surfaces, 24px corners (20px mobile), restrained amber border glow, integrated unchanged illustrations, provider identity, truthful availability, prominent names, catalog descriptions/specification badges and exact orange starting prices. Use full-width gradient Add to Cart and outlined View Details controls with aligned card bottoms. The owner explicitly requested the existing Lucide package for this card; other UI retains its existing icon convention.

No configuration dropdown or Select Configuration heading belongs on a card. Multi-variation Add to Cart opens the original product page at `#configurations`; the customer selects there before the existing add action changes cart state. Never silently add the cheapest/default variation from a multi-variation card. Single-variation cards may add that exact option through the existing store. Keep comparison available. Quote-only pricing stays quote-only, availability stays unverified without authoritative inventory, and logo gaps retain neutral name/initial fallbacks. Do not fabricate in-stock indicators or copy illustrative reference prices/specifications. Keep hover motion finite, respect reduced motion and keyboard focus, and verify exactly 3 columns on all desktop widths (including 1600px and 1920px), 2 columns on tablets and 1 column on mobile; never expand product grids to 4 columns. Preserve Hero, header/footer, detail-page configuration cards, SEO, catalog data and purchasing eligibility.

## Shared Provider Logo Rendering

`ProviderIcon` resolves `public/assets/logos/manifest.json` before legacy monograms, so genuine available marks appear consistently in product headers, category filters, search, provider pages, comparison and cart. Prefer first-party compact assets; preserve original SVG/PNG bytes, colors, proportions and documented provenance/checksums. Historical Linode artwork identifies the unchanged Linode catalog label, without implying a current separate provider or partnership. Use the existing icon-slot dimensions and a light backing for dark marks; do not change card grids, typography or CloudVaultly branding. Unavailable identities keep truthful text fallbacks. Never turn downloaded artwork into a claim of provider authorization, stock or endorsement. Keep product illustration files unchanged during icon-only updates.

## Obsidian Amber Individual Product Pages

The current owner brief supersedes the earlier full-width identity-banner layout for individual product pages. Use the shared `components/product/configuration-studio.tsx`, `studio-configurator.tsx`, `product-experience.tsx` and scoped `studio.module.css`. Desktop uses a prominent unchanged illustration on the left (48%) and product information/purchase controls on the right (52%), with a 40–50px gap and a 1440px maximum content width. On narrow screens the illustration precedes the information. Keep Homepage, header/footer, product cards, catalog files, prices, variation IDs, original logos/images and SEO metadata unchanged.

Render every variation as a separate selectable amber configuration card, never a dropdown; maintain 3/2/1 columns. Share selected variation and bounded quantity (1–99) across hero, summary and compact sticky purchase bar. Compute unit/total amounts from integer catalog cents and add exact selected quantities through the existing cart store. Preserve keyboard radio selection, comparison, quote-only states and existing eligibility checks. Buy Now is enabled only by authoritative eligibility plus connected checkout; current unverified inventory/payment integrations remain explicitly unavailable. Never invent stock, reviews, verification, delivery speed or additional gallery images.

Use sticky accessible section links for Overview, Configurations, Compare options, Specifications, Features, Delivery and FAQ; show Reviews only when approved product reviews exist. Build unique product overview/FAQ content and feature/specification displays from current catalog facts. Include a factual Why Choose panel with an original native cloud infrastructure illustration. Keep illustrative capability labels separate from verified entitlements. Preserve valid service structured data and withhold purchasable Offers until actually eligible; do not invent offer availability for SEO. Respect reduced motion and fully render core content without scripts. The owner requests existing Lucide icons and Framer Motion for these product-page components. Validate pricing/quantity/cart synchronization, responsive hero layout, sticky navigation, SEO, TypeScript, production build, unit/browser tests and automatic deployment.

## Direct Purchasing & Binance Pay Integration

Direct purchasing remains the default for verified, authorized, available, fixed-price offerings: variation/quantity selection → Buy Now or cart → checkout → real payment → authenticated confirmation and tracking. Do not require quotes, support contact or manual approval for eligible fixed-price purchases. Preserve genuine quote-only offerings and all commercial IDs/prices.

The owner has requested a Binance receiving identity. A public Binance Pay ID/merchant ID is not a merchant API key or proof of payment. Collect only the public receiving identity in chat; configure API secrets and backend credentials in server-side environment variables. Distinguish automated Binance Pay merchant checkout from manual Pay ID transfers. Never label manual instructions, a screenshot, a redirect or a customer payment claim as verified payment confirmation.

Before enabling Buy Now, connect authoritative per-variation authorization/eligibility/stock records, server-side catalog price/quantity validation, atomic stock reservation, a durable order store, real gateway order creation, signed idempotent webhooks and access-controlled order tracking. The current static export has no server API runtime; deploy an approved separate backend or deliberately extend hosting architecture before integrating payment secrets. Follow current Binance API documentation, including certificate rotation; do not hard-code webhook public keys. Keep secrets out of NEXT_PUBLIC variables, public assets, logs and Git. Missing dependencies/credentials must be reported honestly without fabricating inventory, successful payments or orders. Preserve existing visual design and master catalog throughout integration.

## Selected Manual USDT Receiving Method

The owner selected manual USDT transfers on BNB Smart Chain (BEP-20), not Binance Pay merchant API checkout. `data/payment-method.json` records the public receiving address `0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6`; address syntax is not proof of ownership or provider authorization. `components/payment-method.tsx` displays configuration status in checkout, without an active invoice or payment-success control. Never request or publish a wallet private key/seed phrase.

The receiving method remains inactive until authoritative stock/authorization records, durable orders, server-issued USD-to-USDT quotes, the verified token contract and on-chain transaction confirmation are connected. Preserve USD catalog prices; never silently treat USD and USDT as interchangeable. Match receipt status, chain, exact token contract/decimals, recipient, invoice amount, confirmation/finality policy and transaction uniqueness before marking an order paid. Enforce idempotency and access-controlled tracking. A receiving address or submitted transaction hash alone must not enable Buy Now or count as payment proof. Manual transfer configuration is not a connected payment gateway.

## Centralized Product Availability

Use `data/product-availability.json` for each published product and variation, resolved by `lib/availability.ts`. Supported public statuses are In Stock, Available to Order, Limited Stock and Out of Stock. Set statuses/quantities only from actual inventory or confirmed permission to accept orders; never infer stock from catalog prices. Null/unknown records render no badge or internal verification text. The owner requested removal of existing unverified badges, including those embedded in artwork. Keep inventory labels out of generated illustrations.

Variation overrides take precedence over product defaults; recorded quantities determine stock and the configured limited-stock threshold. Expired records are hidden. Known unavailable selections cannot be added; unknown selections retain existing draft-cart behavior without enabling payment. Actual purchases still require independent authorization, current backend inventory and connected checkout. Structured Offers must use the same availability and exact prices, and remain absent until purchasing is connected. See `docs/product-availability.md`.

## Primary Buying Keyword URLs

The owner-approved URL map is `data/seo-routes.json`; retain all catalog IDs, prices, variation IDs and asset filenames. Use `productPath`, `providerPath` and `canonicalPath` from `lib/routes.mjs` for public links; never build routes from catalog IDs directly. Canonicals, Open Graph URLs, sitemap, breadcrumbs, search/cart/comparison links and structured data use final non-www HTTPS paths. Filters remain query states canonicalized to `/cloud-service-pricing/`. This migration supersedes older instructions to preserve public slugs.

`data/route-redirects.json` records validated existing sources. Deploy true 308 redirects through `vercel.json`; local `serve.json` mirrors them. Both slash variants go directly to final trailing-slash URLs, preserving queries and browser fragments. Legacy exported alias pages are noindex with final canonicals, only a fallback for static hosting. Flatten retired aliases; never activate proposed aliases that were not published, or add chains.

Imported editorial proposals are in `data/seo-primary-urls.json` and `docs/seo/primary-urls/`. Approved active copy stays in `data/seo-keywords.json`. Do not relabel account configurations as customer-owned setup/integration services without confirmed scope. The current migration holds 18 account-product and 13 provider drafts; their existing research descriptions remain active. Two existing quote-only services and core/support pages use the supplied copy. Keep utility/legal routes and checkout noindex. Run `npm run test:urls`, SEO, TypeScript, production build, unit/browser tests and live one-hop redirect checks before claiming completion. Report held copy separately from technical success.

Disable Next.js priority slash redirects with `skipTrailingSlashRedirect: true` while retaining trailing-slash export directories. Hosting must apply validated legacy redirects before canonical slash normalization. `data/canonical-slash-redirects.json` explicitly normalizes current canonical and utility paths; mirror these in Vercel and the local production wrapper. Check `.next/routes-manifest.json` and both live slash variants to prevent the framework from reintroducing redirect chains.

## Checkout & Order Confirmation

The live checkout implementation is `components/checkout/checkout.tsx`, reached at `/checkout/`; keep it noindex. Use actual catalog IDs, variation prices and bounded cart quantities. `lib/checkout.mjs` creates local request documents and validates optional contact fields; it is not an order backend. Preserve canonical product links, quote-only states, the existing USDT receiving identity and accurate USD subtotals. Do not invent USD/USDT parity, taxes, delivery fees or stock.

The confirmation area must distinguish a prepared local document from an accepted order and verified payment. Never turn URL flags, local storage, a wallet address, a downloaded file or a submitted hash into a confirmed-order/payment signal. Until authoritative inventory, durable orders, invoice quoting and transaction verification are connected, keep Place order disabled and show no order reference. Draft contact information stays in memory and its download, never cart storage. Use Phosphor icons and finite reduced-motion-aware transitions; preserve unrelated page designs.

For CLI production publishing, honor `.vercelignore`: exclude browser profiles and sockets under `.taste-skill/`, local build/test caches, dependencies, Git metadata and environment secrets. Keep all application source and approved public assets in the deployment. A Chrome profile is a local test artifact, not website content; never upload its lock/socket files.

## Owner Availability & Support Update — 2026-11-29

The owner confirmed all currently published products and variations are available. Their centralized status is Available to Order (20 product groups, 72 variations); quantities remain unknown, and unpublished/internal records remain private. This supersedes the previous unknown public availability state. Do not infer provider authorization, stock counts, delivery guarantees or connected payment/order services from this availability confirmation.

`data/contact.json` is the single support-contact source. The owner-supplied Telegram identity is `@Benjmin_Martinez`, linked at `https://t.me/Benjmin_Martinez` on Contact, the footer and checkout. External links open the profile only, with no automatic messages or transmission of customer data. Do not invent WhatsApp numbers, response times or account-verification badges.


## Secure Guest Customer Ordering — 2026-11-29

The latest owner brief permits direct order submission before online payment is connected. For authorized, eligible, available fixed-price variations, use selection → cart/Buy Now → guest checkout → durably saved pending-payment order → private confirmation/tracking. Do not impose quotes, registration, support contact or redundant manual approval on eligible orders. Preserve genuine quote-only items. This supersedes earlier rules requiring an active payment gateway merely to submit a pending-payment order; it never removes provider authorization, server validation, inventory or payment verification.

Deploy the Next.js runtime, including `app/api/orders/` and authenticated management routes. `out/` is read-only inspection output copied from actual pre-rendered pages, not a standalone deployment. Use the private, encrypted Vercel Blob journal through `lib/orders/`; atomic ETag transactions combine orders, finite-stock reservations, idempotency and rate limits. Return a unique reference only after persistence. Never silently replace this with browser storage or a download. Observe the documented capacity limits; migrate to a transactional database before exceeding them.

Require name/email for submitted guest orders; company/requirements are optional. Validate exact catalog prices, quantities, availability and authentic server-only per-variation authorization records in `data/internal/order-authorization.json` on every submission. Unknown/missing/expired authorization fails closed. The owner's availability confirmation and general “yes” do not create independent provider authorization evidence. Keep unpublished master entries private.

Separate order acceptance from payment: receipts remain Pending payment / Unpaid. Preserve the public USDT address, but do not request payment without a verified token contract and exact server-issued USDT invoice. No USD/USDT parity assumption, fake gateway connection, screenshot confirmation or arbitrary mark-paid endpoint. Use signed HttpOnly capability cookies and private access-code recovery for guest tracking; never expose orders by reference or email alone. Server keys stay out of client bundles, logs and Git. See `docs/commerce/customer-ordering.md` for initialization, recovery, management, operational limits and integration gaps.

`data/contact.json` now also contains owner-supplied WhatsApp `+1 251 353 2578` (`https://wa.me/12513532578`). Share Telegram and WhatsApp support links on checkout/receipts and support surfaces, preserving current styling. Links must not automatically send messages or customer details. Run all production, TypeScript, unit, browser and SEO/URL checks before automatic publishing; distinguish synthetic browser fixtures, real storage checks and genuinely enabled live offerings in the final report.


## Approved Purchase Defaults & Release Approval — 2026-11-29

The latest owner instruction supersedes automatic publishing above: ask before any deployment or live charge. This includes pushing to the connected production branch when it would trigger deployment. Preserve the existing no-local-commit rule. Complete local implementation and validation first; never treat a passing fixture as an integrated gateway test.

Buy Now checks out only the exact selected product variation and quantity, independently of the persistent cart. Preserve every other cart item, including an existing cart line for the same variation. Add to Cart persists explicit quantities atomically. Cart checkout consumes only the submitted quantities after durable acceptance, preserving additions made during submission. Reject malformed direct-checkout links instead of silently checking out other items.

Reuse the existing catalog, private order journal, guest-access capabilities, checkout and inventory configuration. Server-side catalog prices, authoritative authorization and current stock must be checked in the same atomic order/reservation transaction; retries are idempotent. Public stock snapshots subtract active reservations and refresh when selection changes or the browser regains focus. Missing stock counts remain unknown, not fabricated. Keep genuine unpriced services quote-only; eligible fixed-price purchases must not need inquiries or manual approval.

Use `/orders/` as the existing noindex private guest order surface, showing only capability-authorized receipts and recent orders. Do not call guest cookies a registered customer-account integration. Preserve semantic forms, accessible controls, responsive styles, descriptive product URLs and page-specific metadata. Change no unrelated visual design.

Online checkout, automatic paid confirmation and account-linked dashboards require an actual configured payment/account integration and verified server-side payment evidence. The current repository has manual USDT receiving details, but no merchant gateway, sandbox credentials or account provider. Do not invent integrations, authorization records, stock, exchange rates or paid statuses. Report missing configuration explicitly and request the existing service/code locations before integrating an unknown provider. Investigate existing receipt logs and reproduce tests before editing the receipt; `rg` exit 1 means no matches, exit 2 means a search error such as a missing file.


## Approved NOWPayments Sandbox — USDT TRON (TRC20)

The owner approved NOWPayments sandbox integration on 2026-11-29, using USDT on TRON (`usdttrc20`). This supersedes the old manual BEP-20 method as checkout's selected payment integration. Preserve the historical receiving record but do not display its BSC address as a TRON address. Use `lib/payments/nowpayments.ts` and `nowpayments-core.ts`; API calls are server-only and hard-locked to `https://api-sandbox.nowpayments.io/v1`. Live mode is rejected, even if environment settings request it. Live activation and deployment still require separate approval.

Configure `NOWPAYMENTS_MODE=sandbox`, `NOWPAYMENTS_SANDBOX_API_KEY`, `NOWPAYMENTS_SANDBOX_IPN_SECRET`, `NOWPAYMENTS_IPN_CALLBACK_URL`, and `ORDER_STORE_NAMESPACE=sandbox/nowpayments`. The callback must be public HTTPS at `/api/payments/nowpayments/ipn/`. Keep the sandbox journal separate from production. Optional provider test cases are `success`, `common`, `failed`, and `partially_paid`; only the server can choose the scenario.

Create payments from the stored server-calculated USD total, with fixed `usdttrc20`, never a client price or a USD/USDT parity assumption. Persist the creation claim before contacting the provider. Reuse the same payment on retries; ambiguous timeouts remain reserved for reconciliation instead of creating duplicate invoices. Verify recursive key-sorted HMAC-SHA512 IPNs in constant time, then independently GET the provider record. Match order/payment IDs, original fiat amount/currency, crypto currency, quote and address. Only `finished` plus full actual payment may confirm. Blockchain `confirmed`, partial, failed, expired or forged notifications must not confirm orders.

Commit verified payment state and stock consumption in one ETag transaction. Duplicate/reordered callbacks cannot consume stock twice or downgrade a completed payment. Keep paid stock committed after expiry; never automatically restock refunds. Retain active/uncertain payment reservations until provider reconciliation. Re-check capacity before confirming late payments against released reservations. Display sandbox confirmation explicitly; sandbox results never authorize live fulfillment. Receipts and the existing private guest dashboard show the saved verified state, not URL flags or customer claims.

Use `npm run test:payments:sandbox` only with configured sandbox credentials, an initialized sandbox journal and a public callback connected to the same namespace. It must fail clearly when setup is missing; offline fixtures do not count as real gateway verification. See `docs/commerce/nowpayments-sandbox.md`. Customer-account integration is still absent; do not misrepresent guest capability access as registered-account authentication.


## Current Direct Wallet Payment Approval — 2026-11-29

The latest owner request supersedes the NOWPayments sandbox plan: use direct USDT wallet transfers, without payment processor clients, payment-creation endpoints or IPN callbacks. The owner authorized live manual receiving instructions and deployment of this update after validation. This is not permission for the agent to send funds or fabricate receipt of payment. Future unrelated deployments still require approval unless explicitly requested.

`data/direct-payments.json` is the active configuration. The owner confirmed the numerical pricing rule `$15 USD → 15 USDT`; this is merchant pricing, not an exchange-rate or peg guarantee. The confirmed BEP-20 address is `0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6`. No actual TRC20 receiving address was supplied; keep TRON disabled until the owner supplies one. Never reuse an EVM/BSC address as a TRON address or invent wallet details. The old `data/payment-method.json` remains historical reference only.

Save an immutable address/network/USDT-amount quote with each accepted eligible order, using server-calculated catalog cents. Keep secure order storage, guest access, pricing, authorization, inventory reservations and idempotency intact. Show direct receiving details and the approved amount; an address, transaction hash, screenshot or customer flag is not paid confirmation. Receiving is manual; no payment API key is required.

Only an authenticated merchant operation may record independently verified receipt. `scripts/record-direct-payment.mjs` requires server storage credentials and explicit receipt attestation, matching token/network/address/amount/transaction reference. It records merchant manual review, not an automated blockchain check. Validate actual USDT token, recipient, confirmations and receipt independently before running it. Reject reused transactions, underpayments and stock conflicts; commit payment and stock once. Do not expose a customer-facing mark-paid action. Never run the recording command against real orders without actual payment evidence.

The active app contains no NOWPayments HTTP client, invoice endpoint or callback route. Pure legacy record/security code may remain for historical test data compatibility, but must never reactivate a gateway. Keep private orders and checkout noindex, retain the exact catalog and design, run build/TypeScript/unit/browser/SEO checks, then publish only the validated source. Document missing TRC20 details and real product-authorization data honestly rather than implying that all products can already be purchased.

## Private Payment Notifications

Queue `paidNotification` atomically with the first verified Paid transition; never enqueue from checkout input, unpaid orders, historical sandbox fixtures or repeated verification. The active merchant receipt-verification command attempts immediate delivery. Keep verified amount, currency and transaction reference from stored server evidence; Telegram text contains only these fields and the order ID. Use server-only `TELEGRAM_BOT_TOKEN` and positive numeric private `TELEGRAM_CHAT_ID`, never support usernames or customer details.

The encrypted order journal is the durable outbox. CAS leases prevent concurrent workers and repeated callbacks from sending the same acknowledged event. Telegram failures leave Paid/stock unchanged; retry with backoff and Telegram retry_after. The authenticated `/api/internal/notifications/telegram/` endpoint requires `CRON_SECRET` (32+ characters). Vercel runs a daily retry compatible with Hobby; configure a more frequent authenticated scheduler for faster retries on a supporting plan. Never expose a public delivery/mark-paid endpoint. See `docs/commerce/telegram-notifications.md`. Do not claim exactly-once network delivery: Telegram sendMessage has no idempotency key, so an accepted message followed by a lost response/storage acknowledgment can be repeated on recovery.

## ChainerPay Test Checkout — 2026-11-30

The owner approved ChainerPay test-mode USDT BEP-20 integration. Use the official contract at https://chainerpay.com/docs: server-side HMAC-SHA256 request signing, signed raw-body webhooks with five-minute freshness, then an independent authenticated invoice lookup before confirming. The supplied pk_test key is a public test key, never proof of live payments; its matching sk_test secret must be configured server-side. Keep CHAINERPAY_ENABLED=false until the isolated sandbox/chainerpay journal and both keys are configured. No automatic production/live activation or deployment approval is implied.

Preserve the current direct-wallet flow when disabled. Test orders carry an explicit payment intent and test receipt labels, never authorize fulfillment and never send real Paid Telegram alerts. Only accept full paid/overpaid invoices matching the saved order, exact USD total, mode, store, invoice, quoted USDT BEP-20 amount, recipient and confirmed transaction. Atomically commit paid/stock once. Persist the exact signed invoice-creation request before sending; replay it unchanged only within its timestamp window. Ambiguous stale requests stay reserved for provider reconciliation, never create replacement invoices automatically. Keep active invoice reservations and prevent cancellation from releasing them. See docs/commerce/chainerpay.md for setup and limitations.

## Telegram Channel Destination — 2026-12-01

The owner clarified that CloudVaultly payment alerts should go to the `@cloudvaultly` channel/group, superseding the private-only destination above. TELEGRAM_CHAT_ID may be an explicitly chosen public @channel username or a numeric private/group chat ID. Keep TELEGRAM_BOT_TOKEN server-only; the bot must be allowed to post in the selected chat (channel administrators must add it). Check the returned chat ID/type or public username before acknowledging delivery; retry failures without changing Paid. Keep the existing no-PII message fields, outbox deduplication and test-payment exclusion. Never substitute the public support username for this destination or publish a test payment as real receipt of funds.

## ChainerPay Gateway Hardening — 2026-12-01

Use only documented invoice POST/GET APIs and raw-body HMAC webhook authentication, with independent merchant invoice retrieval. Synchronize paid, underpaid, expired and unavailable states; do not invent provider events. Private receipt polling and the authenticated `/api/internal/payments/chainerpay/` worker reconcile missed callbacks. Default cron is daily for Hobby compatibility; a faster supporting scheduler is an explicit operational requirement for unattended low-latency reconciliation. Keep server prices, atomic reservations, exact request replay, duplicate transaction protection and capability-based private tracking.

Actual provider test payments use simulated `test_…` references. Accept these only from independently retrieved test-mode, livemode=false, simulated=true records with full quoted payment and required confirmations. Never treat them as real funds, fulfillment authorization or real Telegram alerts. Release expired/unavailable stock only after provider verification confirms no observed payment; retain partial-transfer reservations for reconciliation. Recover ambiguous invoice creation with the authenticated existing-invoice operator endpoint, never a new invoice or arbitrary mark-paid action. Keep live mode disabled and preserve the current wallet UI until the gateway is approved and operational. Merchant variables, callbacks, eligibility requirements and actual test evidence are documented in `docs/commerce/chainerpay.md` and `chainerpay-test-results.md`.

## Production Payment Preparation — 2026-12-01

The owner authorizes production preparation and deployment, while withholding real-payment activation until actual credentials, merchant/product approvals and verification tests pass. This supersedes the previous hard-coded test-only gateway design; it does not authorize charges, fabricate approval, or relax eligibility checks. Keep production `CHAINERPAY_ENABLED=false` and `CHAINERPAY_LIVE_ENABLED=false` during preparation. Production uses only LIVE credential slots, canonical origin and production order namespace; preview/development use TEST slots and sandbox/chainerpay. Legacy generic credential slots are test-only fallback and must be removed from production after the test pair is safely preserved in development/preview.

Use the documented shared API host, mode-specific signatures and independent invoice verification. A production configuration needs real live keys, verified merchant store ID and actual approval reference; test keys never unlock it. Live variation eligibility requires both provider permission and genuine processor acceptance in `data/internal/chainerpay-approvals.json`. Mainnet invoices must carry mainnet/true mode flags, real BSC recipients/transaction hashes, full quoted USDT and required confirmations. Only first verified live Paid transitions enqueue real Telegram alerts; test confirmations remain clearly labeled and cannot authorize fulfillment. Preserve all catalog data, visual designs, SEO and URLs. Exact setup, callback URLs and launch limitations are in `docs/commerce/chainerpay-production.md`. Report credential presence separately from authenticated provider checks; never claim live authentication or payment success without actual evidence.

## Seller-Request Checkout — 2026-12-03

For the owner-requested manual checkout, render four steps: local contact details, configured USDT network/wallet, optional read-only TXID check, and explicit review before preparing a Telegram draft. Preserve the operational ChainerPay checkout when that gateway is enabled. Preparing or copying a request must not create an order, send messages automatically, claim payment, reserve inventory, or alter private receipts. Keep name/email required for the draft and phone/Telegram/notes optional; never persist contact fields in browser storage or include them in blockchain requests. Use the seller contact in `data/contact.json`, not the separate merchant-alert channel.

Keep receiving wallets centralized in `data/direct-payments.json`. The owner confirmed TRC20 `TG8xgXfm7UFoek1VTFZasvdC4fhus2M89j` and the existing BEP20 wallet; ERC20 stays disabled until its own receiving address is supplied. Never infer a receiving address across networks. Preserve the approved same-numeric USD-to-USDT amount rule and quote-only exceptions.

`/api/payments/verify-transfer/` must calculate amounts from catalog lines server-side, enforce same-origin requests and durable rate limits, validate the network/token/recipient/amount and finalized successful receipt, and return private, non-cacheable results. Keep RPC credentials server-only (`BSC_RPC_URL`, `ETHEREUM_RPC_URL`, optional `TRON_API_KEY`). No public TXID endpoint may mark orders Paid: a historical matching transfer does not establish customer ownership or a new purchase. Clear results when network, TXID or cart changes. Handle failures honestly, retaining merchant review for mismatches. See `docs/commerce/seller-checkout.md`; run unit, browser, TypeScript, production and SEO checks before release. Ask before deployment or a live charge.
