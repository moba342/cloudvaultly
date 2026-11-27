# Saphry cloud marketplace

A premium cloud services marketplace built with Next.js App Router, strict TypeScript, Tailwind CSS, Framer Motion, and Lucide Icons. The working name is Saphry; replace it after brand approval.

## Local development

Use Node.js 22+:

```sh
npm ci
npm run dev
```

Open the printed localhost URL. For a production export:

```sh
NEXT_PUBLIC_SITE_URL=https://your-production-origin.example npm run build
npm run typecheck
npm test
npm run check:format
npm run test:browser
npm run start
```

The static output is in `out/`. `npm run start` serves that production export on port 3000 using `serve`; use `npm run start -- --listen tcp://127.0.0.1:4178 --no-port-switching` for a specific smoke-test port. `next start` is not used with static exports ([Next.js documentation](https://nextjs.org/docs/app/guides/static-exports)). Sites identity is in `.openai/hosting.json`; preserve it on subsequent deployments.

## Implemented

Homepage, searchable and filterable service catalog, provider landing pages, service detail pages with selectable configurations, comparison for three services, persistent cart with quantities, quote preparation/download, order tracking surface, contact inquiry downloads, FAQ, policy pages, service JSON-LD, metadata, robots and sitemap. Data is centralized in `lib/catalog.ts`.

## Commerce status

This is a working frontend, not a live payment system. Catalog entries are service scopes derived from the brief, not approved purchasable SKUs. Prices, exact infrastructure specifications, capacity, delivery windows, and provider authorization need owner input. Nothing is represented as in stock or paid. Cart and comparison use local storage. Checkout downloads a request draft; it does not submit, create an order, or collect a payment. Contact downloads an unsent inquiry. Order tracking reports the missing live integration. Telegram and WhatsApp handles are not configured.

Before accepting money, add an authenticated order backend, server-validated catalog prices, a payment processor and idempotent webhooks, customer order authorization, active support channels, and owner-reviewed legal policies. The current policy pages describe this build’s behavior and require final business review.

Provider marks are local assets resolved by the design skill; license/source details are in `public/icons/icons-credits.json`. The infrastructure art is native CSS/SVG. Fonts are locally hosted Outfit, Inter, Space Mono, and a Great Vibes signature accent. Motion respects reduced-motion preferences.

## Animation integration and browser checks

Client effects import the executable runtime from `lib/animations/` using literal,
TypeScript-resolved module paths. The adjacent `.d.mts` files describe the actual
JavaScript exports. The React adapter mounts the existing pinned-chapters effect
after hydration and restores React-owned nodes on cleanup. Vendor logic is retained
byte for byte; original public assets remain available for compatibility.

Animation CSS is imported through `app/layout.tsx`, after `globals.css`, preserving
the original global → motion → pinned-chapters cascade. Keep the Tailwind import
at the beginning of `globals.css`; do not append public URL imports after its rules.

`npm run test:browser` starts and stops the production server itself and uses an
installed Chrome on macOS. On other machines, install Chromium with
`npx playwright install chromium` or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to an
existing Chromium executable. Browser tests cover all application routes, console
and network failures, hydration, animation navigation/remounting, reduced motion,
mobile buying-request flows, and five-width visual preservation. The visual baseline
was captured from the unchanged export before this repair; update it only for
reviewed design changes. No ESLint command is configured.

## Current visual reference

`DESIGN.md` is the supplied Temporal Resonance Array document, retained verbatim.
The refresh applies its orange/cyan palette, black/graphite surfaces, rounded
components, and typography accents. Existing structure, grids, spacing, responsive
behavior, and animations are preserved. See `docs/design-refresh.md` for how the
reference was adapted to those explicit constraints.
