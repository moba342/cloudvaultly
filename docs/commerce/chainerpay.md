# ChainerPay payment integration

Official contract: [ChainerPay documentation](https://chainerpay.com/docs), reviewed 2026-12-01. The existing Next.js runtime provides the secure backend; this is not a static-export payment implementation. `out/` is inspection output only.

## Current activation state

Test keys are stored in Vercel production/preview server environments and in the ignored, mode-0600 local test configuration. The encrypted `sandbox/chainerpay` journal has been initialized. `CHAINERPAY_ENABLED=false` preserves the existing manual-wallet checkout until the gateway rollout is approved and operational. Production mode now has separate live credentials, merchant identity and approval gates; it remains disabled. See `chainerpay-production.md`. Provider/product authorization records remain empty; no real offerings are enabled merely by having an API key.

## Exact environment variables

| Variable | Required value / purpose |
| --- | --- |
| `CHAINERPAY_ENABLED` | `true` only on the approved, isolated test deployment; currently `false` |
| `CHAINERPAY_MODE` | `test` |
| `CHAINERPAY_PUBLIC_KEY` | Matching store `pk_test_…` key; server environment |
| `CHAINERPAY_SECRET_KEY` | Matching store `sk_test_…` secret; server environment only |
| `CHAINERPAY_SITE_ORIGIN` | Exact public HTTPS test origin, no trailing slash; defaults to `https://cloudvaultly.com` |
| `ORDER_STORE_NAMESPACE` | Exactly `sandbox/chainerpay` when enabled |
| `BLOB_READ_WRITE_TOKEN` | Existing private Vercel Blob store credential |
| `ORDER_ENCRYPTION_KEY` | Existing 32-byte encryption key encoded as 64 hex characters |
| `ORDER_ADMIN_TOKEN` | Existing high-entropy private operator credential |
| `CRON_SECRET` | At least 32 random characters for reconciliation/retry workers |

`.env.chainerpay.local` is not automatically loaded by Next.js. Load test environment variables intentionally; never copy production platform flags into local servers. No keys belong in Git, client bundles, public reports or `NEXT_PUBLIC_` variables.

## Merchant setup and callback URLs

1. Dashboard → Wallets: connect and prove ownership of the merchant receiving wallet. Dashboard → Stores: select the store belonging to this website. Generate its matching test key pair.
2. Enable USDT BNB Smart Chain (`bep20_usdt`) under the store's receiving addresses. Hosted checkout is restricted to this approved network; do not send real tokens to simulated test addresses.
3. Set the store website to the test origin. Configure its webhook as `<origin>/api/payments/chainerpay/webhook/`. The per-invoice notify URL is identical. ChainerPay restricts this URL to the store's own domain (exact host for shared hosting platforms).
4. Invoice success/cancel URLs are both `<origin>/orders/?order=<CV-order-ID>`. Guest capability cookies or private recovery codes still protect receipts; a redirect/query flag never marks Paid.
5. For the canonical production host these URLs are `https://cloudvaultly.com/api/payments/chainerpay/webhook/` and `https://cloudvaultly.com/orders/?order=<CV-order-ID>`. A separate test deployment must set its own origin and matching ChainerPay store configuration.
6. Submit only eligible, authorized catalog variations. Server-side validation checks current prices, quantity, inventory and authorization in the atomic order/reservation transaction. Test approvals do not create provider resale authorization.

## API and security contract

The only merchant API endpoints used are documented `POST https://chainerpay.com/api/v1/invoices` and `GET https://chainerpay.com/api/v1/invoices/{id}`. Sign `timestamp + '\n' + METHOD + '\n' + path + '\n' + rawBody` with HMAC-SHA256. Headers are `X-Api-Key`, `X-Timestamp`, `X-Signature`. No customer identity/access code is shared with the processor.

Persist the exact invoice-creation body/timestamp before sending. Exact replay within four minutes reuses the signed request; new timestamps must not create replacement invoices after an ambiguous response. Private operator recovery at `POST /api/admin/payments/chainerpay/reconcile/` accepts an order ID and existing invoice ID, authenticated with the existing admin Bearer token. It independently fetches and matches the invoice; it cannot fabricate Paid or create another payment.

Webhooks require fresh `X-Webhook-Timestamp` (five-minute window), `X-Webhook-Signature: v1=<HMAC-SHA256(timestamp + '.' + rawBody)>`, matching `X-Webhook-Id`/envelope ID and `X-Webhook-Event`/type. Verify before parsing/trusting; independently retrieve the saved invoice using merchant credentials. Match invoice/store/order, exact USD total, mode/livemode, quoted crypto amount, network, recipient and transaction reference. Full Paid/Overpaid requires the entire quoted USDT amount and 15 BSC confirmations; provider underpayment tolerance does not authorize short-payment fulfillment.

Actual test transactions use `test_…` references. These are accepted only with an independently retrieved `mode=test`, `livemode=false`, `payment.simulated=true` record and full confirmation/amount checks. They never authorize fulfillment or real-payment Telegram alerts. Live references cannot bypass the test-mode guard.

## Status synchronization and failures

Process `invoice.paid`, `invoice.underpaid`, `invoice.expired` and `merchant.plan_inactive` through independent invoice retrieval. Do not invent an `invoice.failed` event: the official contract does not document one. An unavailable/expired invoice maps to a failed local payment, never Paid. Underpaid funds remain unconfirmed and require reconciliation; active transfer reservations stay held. Release stock only for independently verified unavailable/expired invoices with no observed payment. Late full payments must pass a fresh capacity check. Paid callbacks cannot downgrade status or consume stock twice.

Private receipt reads reconcile at most once per 15 seconds, with a CAS lease across concurrent workers. Visible pending receipts poll every 15 seconds and refresh on focus. The background GET `/api/internal/payments/chainerpay/` requires `Authorization: Bearer <CRON_SECRET>`; the default Vercel cron is daily at 00:30 UTC, compatible with Hobby. Configure an authenticated scheduler every 10 minutes or a supporting Vercel plan for faster unattended reconciliation. Each worker invocation bounds runtime/batch size and prioritizes oldest checks; monitor backlogs. Provider delivery retries are documented as 12 attempts with increasing backoff, and can be resent from the merchant dashboard.

## Launch gate

Do not enable live payments until merchant account eligibility, legally permitted product scope, documented provider authorization, authoritative inventory, live credentials, store wallet ownership, callback reachability and end-to-end tests are confirmed. Live activation requires the production gates documented in `chainerpay-production.md`; swapping keys cannot unlock it. Preserve current storefront layout, catalog, prices, images, SEO and URLs. See `docs/commerce/chainerpay-test-results.md` for actual test evidence and remaining gaps.


## Catalog eligibility records

Before enabling real offerings, supply authentic per-variation records in `data/internal/order-authorization.json`, keyed by the existing `<product-slug>:<variation-id>`. Required fields are `authorized`, `allowOrders`, `evidenceReference` pointing to actual provider permission, and a current ISO `expiresAt`. No records were added by this integration. Central availability remains `data/product-availability.json`; use actual quantities where known, and never convert unknown quantities into stock guarantees.

API timeouts, transport failures and malformed provider responses retain the existing order/reservation and never imply Paid. Stale ambiguous invoice creation requires the authenticated recovery endpoint and an existing merchant invoice ID. It must not be retried with a newly signed creation request merely because a response was lost.
