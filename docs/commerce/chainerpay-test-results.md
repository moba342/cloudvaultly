# ChainerPay integration test evidence

Date: 2026-12-01. Network: USDT BNB Smart Chain (`bep20_usdt`). Scope: sandbox only. No real funds, production customer orders, fulfillment or real Paid Telegram alerts.

## Actual provider-backed tests

Tests used the official signed merchant API and ChainerPay's hosted test checkout, with the owner's test keys. No private keys, customer records, store IDs, receiving addresses or API secrets are included in this report.

| Scenario | Actual provider result | Local reconciliation result |
| --- | --- | --- |
| Invoice creation | HTTP 201, `mode=test`, `livemode=false`, pending invoice and hosted checkout | Server-priced USD 15.00 diagnostic invoice |
| Pay exact amount | Hosted test control → authenticated GET returned `paid`, 15 confirmations, simulated USDT 15.0000 | Paid/test-confirmed; repeated reconciliation did not recommit stock |
| Underpay 60% | Hosted test control → authenticated GET returned `underpaid` | Remained unpaid; reservation retained for reconciliation |
| Expire now | Hosted test control → authenticated GET returned `expired`, no payment | Failed local payment; unpaid reservation released |

Local reconciliation above used diagnostic, in-memory test orders, not customer orders or published catalog changes. The actual provider uses `TEST_BSC_…` addresses and `test_…` transaction references for simulated payments. This exposed and corrected the old live-hash-only validation. Test references require an independently fetched simulated test invoice and full payment/confirmation checks.

## Automated application verification

The test suite covers request signing, timestamp freshness, altered raw bodies, wrong/live mode, independent lookup before Paid, wrong amounts/currency/store/order/network/recipient, short payments, insufficient confirmations, duplicate callbacks, concurrent invoice creation, unchanged signed-request replay, ambiguous creation recovery, stock conflicts, expiry/partial-transfer reservations, unavailable merchant plans, private tracking, status synchronization throttling, payment controls, test labels and responsive layouts.

Webhook handler tests execute the actual route with controlled repository/provider adapters. A signed Paid payload cannot confirm a provider-pending invoice. Paid callbacks/replays commit stock once and never create a real Telegram alert. Browser fixtures are distinguished from the actual provider tests above.

Validation results:

- Production build and strict TypeScript: passed.
- Unit tests: 98 passed, zero failed/skipped, including the actual webhook route and operator cancellation guard.
- Full Playwright browser suite: 104 passed, zero failed/skipped.
- After the final cancellation guard change, the production build, TypeScript, all 98 unit tests and all seven gateway browser tests were rerun successfully.
- Rendered SEO and URL audits: passed; indexable catalog and canonical URLs preserved.
- Changed-source formatting and source/public-artifact secret scan: passed.
- New private operator/reconciliation routes returned HTTP 404 with private/no-store headers to unauthenticated production-runtime requests.

## Explicitly not verified / not activated

- End-to-end provider webhook delivery to an enabled, publicly deployed sandbox backend has **not** been verified. The current production gateway is disabled; its webhook does not process these diagnostic invoices. Test delivery attempts in the merchant dashboard are not proof of connected order management.
- No live funds were accepted, no merchant live eligibility was certified, and no product authorization records were invented. Current server-only authorization records are empty.
- No public order submission was enabled for unauthorized offerings. Provider test invoices do not imply permission to sell cloud accounts, credits or other provider services.
- The preparation release keeps the public gateway disabled. A separate approved test deployment, matching store domain/callback and genuine eligible order fixtures are required for the final public-callback test.

Before live activation, complete the launch gate in `chainerpay.md`, verify the complete public sandbox callback flow, and obtain explicit approval. The prepared production implementation keeps live activation behind separate credentials and merchant/product approval gates; activation remains disabled.


Production preparation reran the real provider sandbox scenarios with the current test keys using `npm run test:payments:chainerpay -- --run` (load the isolated test environment explicitly). Exact payment, 60% underpayment, expiry and repeated reconciliation passed without production order writes. Positive live-mode unit fixtures are synthetic security tests, not live API authentication or merchant approval. See `chainerpay-production.md`.
