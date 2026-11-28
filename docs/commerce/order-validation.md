# Customer ordering validation — 2026-11-29

- Strict TypeScript: passed (`npx tsc --noEmit`).
- Production Next.js build: passed, including order API functions.
- Node unit tests: 52 passed, zero failed/skipped.
- Playwright production tests: 82 passed, zero failed/skipped.
- SEO: all 41 indexable pages covered; zero missing primary/secondary assignments or duplicate metadata.
- URL audit: 41 canonical pages, 41 legacy redirects, 46 slash redirects; zero errors.
- Dependency audit: zero vulnerabilities after the scoped transitive Zod security update.
- Real private storage diagnostics: encrypted round trip, private access enforcement, ETag concurrency, durable order transaction, idempotent retry and finite-stock reservation passed in isolated diagnostic objects, subsequently deleted. Production orders preserved.
- Security tests: guest cookie tampering, private lookup access, bounded/same-origin JSON writes, server-side prices, storage failures, oversized journal rejection and unavailable/unauthorized selections covered.
- Browser ordering success uses explicit synthetic API fixtures, never fake live payment confirmations.
- Compared 223 catalog, design, SEO and asset files against the previously published repository: unchanged.

## Activation limits

The real encrypted order store and authenticated management API are connected. No per-provider authorization document references were supplied, so the server-only eligibility configuration has no active records. Owner-confirmed availability is retained; it does not substitute for authorization. Those selections remain blocked from real order submission until genuine records are configured.

The manual USDT/BEP-20 receiving address and Telegram/WhatsApp support links are preserved/configured. No merchant gateway, exact token contract, USD-to-USDT invoice feed, on-chain payment verifier or transactional email service is connected. Pending-payment orders are supported for eligible offerings, but no payment-success or fulfillment claim is made. See customer-ordering.md for operational capacity, recovery and initialization.

## Vercel adapter compatibility

The first remote attempt compiled Next successfully, then failed because the optional local inspection copier ran after Vercel consumed its pre-rendered HTML (`index.html` no longer existed in the local build path). The copier now runs only outside Vercel; hosted builds deploy native Next output and all API functions. This does not bypass compilation or TypeScript checks. Local inspection, SEO and browser validation remain enabled.
