> Historical record: superseded by the owner-approved direct wallet payment update. NOWPayments clients, payment routes and sandbox commands are no longer active. See [direct-wallet-payments.md](direct-wallet-payments.md).

# Purchase defaults and NOWPayments sandbox verification — 2026-11-29

## Implemented locally

- Buy Now creates an independent checkout selection for the exact variation/quantity. Existing cart lines, including the same variation, remain intact before and after direct-order submission.
- Add to Cart adds explicit quantities atomically. Cart checkout consumes only submitted units; quantity edits/removal/persistence remain supported.
- Public inventory snapshots subtract active reservations and refresh on selection changes/focus. Server prices and stock are validated atomically. Unknown stock quantities remain unknown.
- Existing private guest order access now supports a recent-orders dashboard. No registered customer-account integration was found or invented.
- NOWPayments USDT/TRON (TRC20) is integrated in **sandbox only**: server-created payment claims, authoritative USD pricing, provider crypto quotes, signed IPNs, independent provider lookup, full-payment checks, duplicate/reordered event protection, atomic stock commitment, and safe same-order retries after verified failures.
- Sandbox receipts/dashboard distinguish pending, verified, failed and refunded states. Sandbox results authorize no real fulfillment; live API selection is rejected.
- AGENTS.md documents the defaults and approval requirement before deployment, a deployment-triggering push, or a live charge. Required sandbox configuration is in `.env.example` and `nowpayments-sandbox.md`.

## Receipt investigation and fixes

The saved historical failure was a strict-mode collision between an unscoped `getByRole("alert")` and Next.js’s route announcer. The existing test already scopes that locator to `#checkout-form`. The fresh baseline passed all five selected receipt/checkout tests before the receipt component was modified for sandbox payment states; there was no reproduced receipt-rendering defect in that baseline.

The new sandbox receipt test then exposed genuine overflow at 320px. DOM inspection identified the long order-reference link and status rows extending to x=321/344. Scoped CSS now allows those texts to wrap and constrains the status grid without clipping, changing colors/fonts, or altering unrelated layouts. All responsive receipt cases pass.

A real storage-backed local request also exposed NextURL’s `127.0.0.1`→`localhost` normalization. Origin validation now recovers the actual loopback origin from Host while retaining protocol/port matching and cross-site rejection. An added security regression test and the running local application verify this fix.

Existing log files were checked for existence before inspection. `rg` exit 1 is no matches; exit 2 is an actual search error, not a failed browser test.

## Actual validation

| Check | Result |
|---|---|
| `npm run build` | Passed |
| `npx tsc --noEmit` | Passed |
| `npm test` | 69 passed, zero failed/skipped |
| `npm run test:browser` | 98 passed, zero failed/skipped |
| `npm run test:seo` | 41 indexable pages covered; zero audit errors |
| `npm run test:urls` | Zero errors; existing canonical/redirect architecture preserved |
| Targeted Prettier check | Passed for changed commerce/payment modules |
| `npm run check:format` | Three pre-existing warnings in untouched files; see below |
| `npm audit` | Zero vulnerabilities |
| Client bundle secret-name scan | No payment/storage/admin secret variable names in `.next/static` |
| Preservation comparison | 224 catalog/design/SEO/asset files unchanged against published source `7cf6706` |

The application was started locally at `http://127.0.0.1:4180` with existing storage/admin credentials and an isolated diagnostic journal. Real encrypted storage, ETag transactions, concurrent reservation, management access and private-order denial passed. The runtime reported 72 inventory variations and zero authorized live offerings. Unauthorized purchase returned 409; private receipt access returned 404. No unauthorized customer order was accepted. The app was stopped and temporary diagnostic records deleted; production orders were untouched.

## Not yet verified against the real payment provider

`npm run test:payments:sandbox` was attempted and correctly stopped for missing configuration. Re-running with the existing protected storage environment narrowed the missing settings to:

- `NOWPAYMENTS_SANDBOX_API_KEY`
- `NOWPAYMENTS_SANDBOX_IPN_SECRET`
- `NOWPAYMENTS_IPN_CALLBACK_URL`

Also set `NOWPAYMENTS_MODE=sandbox` and an initialized `ORDER_STORE_NAMESPACE=sandbox/nowpayments`. A real reachable HTTPS callback must run this code against that same namespace. No real NOWPayments payment or signed provider callback was fabricated or reported as passed. Offline unit tests inject provider contracts, and browser tests use explicit receipt/API fixtures. Those test success, failure, polling, retries and security behavior; they do not establish a connected merchant account.

Per-product authorization records remain absent. Owner-confirmed Available to Order status is preserved, but does not independently authorize product sales. Sandbox operator verification creates synthetic test orders only; public purchasing checks remain intact. Customer-account authentication remains unconfigured; the dashboard reuses existing private guest capabilities.

## Existing formatting warnings

`components/home.tsx`, `tests/browser/homepage-rendering.spec.ts` and `tests/browser/support.spec.ts` were not reformatted, preserving unrelated source. These three known formatting warnings are separate from the passing application/build/test checks.

## Release status

Changes are local for review. No local commit, production-branch push, deployment, live charge or live-payment activation was performed. The production website remains unchanged. Ask for approval before publishing or activating real payments.
