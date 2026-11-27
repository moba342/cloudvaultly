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
```

The static output is in `out/`. Sites identity is in `.openai/hosting.json`; preserve it on subsequent deployments.

## Implemented

Homepage, searchable and filterable service catalog, provider landing pages, service detail pages with selectable configurations, comparison for three services, persistent cart with quantities, quote preparation/download, order tracking surface, contact inquiry downloads, FAQ, policy pages, service JSON-LD, metadata, robots and sitemap. Data is centralized in `lib/catalog.ts`.

## Commerce status

This is a working frontend, not a live payment system. Catalog entries are service scopes derived from the brief, not approved purchasable SKUs. Prices, exact infrastructure specifications, capacity, delivery windows, and provider authorization need owner input. Nothing is represented as in stock or paid. Cart and comparison use local storage. Checkout downloads a request draft; it does not submit, create an order, or collect a payment. Contact downloads an unsent inquiry. Order tracking reports the missing live integration. Telegram and WhatsApp handles are not configured.

Before accepting money, add an authenticated order backend, server-validated catalog prices, a payment processor and idempotent webhooks, customer order authorization, active support channels, and owner-reviewed legal policies. The current policy pages describe this build’s behavior and require final business review.

Provider marks are local assets resolved by the design skill; license/source details are in `public/icons/icons-credits.json`. The infrastructure art is native CSS/SVG. Fonts are locally hosted Outfit. Motion respects reduced-motion preferences.
