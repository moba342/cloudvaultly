# ChainerPay production preparation

Official sources reviewed 2026-12-01: [API](https://chainerpay.com/docs), [Terms](https://chainerpay.com/terms), [Acceptable use](https://chainerpay.com/acceptable-use).

## Exact API contract

Both modes use `https://chainerpay.com/api/v1`. Invoice creation is `POST /invoices`; retrieval is `GET /invoices/{id}`. There is no separate invented production host. Live store keys use `pk_…` / `sk_…` without `test_`; test keys use `pk_test_…` / `sk_test_…`. HTTP requests use `X-Api-Key`, `X-Timestamp`, `X-Signature` (HMAC-SHA256 of timestamp/newline/method/newline/path/newline/raw JSON). Amounts remain strings, sourced from the saved server-calculated USD order total. Network is the approved USDT BEP-20 code `bep20_usdt`.

Webhooks use `X-Webhook-Id`, `X-Webhook-Event`, `X-Webhook-Timestamp`, `X-Webhook-Signature: v1=<HMAC-SHA256(timestamp + '.' + rawBody)>`, signed with the matching store secret. A separate owner-supplied unexplained webhook token is not substituted for this documented signing key. Validate freshness/signature, then independently GET the saved invoice. Paid requires matching order/store/invoice/currency/amount/network/recipient, full payment and 15 confirmations. Mainnet records require `mode=mainnet`, `livemode=true`, a real BSC transaction hash and no simulation flag. Test records never become live confirmations or fulfillment authorization.

## Environment separation

| Variable | Production | Development / Preview |
| --- | --- | --- |
| `CHAINERPAY_ENABLED` | `false` until complete launch approval | `false` until an isolated sandbox is operational |
| `CHAINERPAY_MODE` | `live` | `test` |
| `CHAINERPAY_LIVE_ENABLED` | `false`; additional explicit live activation gate | `false` |
| `CHAINERPAY_LIVE_PUBLIC_KEY` | Actual live store public key; not supplied | Do not configure |
| `CHAINERPAY_LIVE_SECRET_KEY` | Actual live store secret, sensitive server variable; not supplied | Do not configure |
| `CHAINERPAY_TEST_PUBLIC_KEY` | Must be absent | Store test public key |
| `CHAINERPAY_TEST_SECRET_KEY` | Must be absent | Store test secret; sensitive in preview, development-server environment only |
| `CHAINERPAY_SITE_ORIGIN` | `https://cloudvaultly.com` | Exact HTTPS sandbox deployment origin before enabling |
| `ORDER_STORE_NAMESPACE` | `production` | `sandbox/chainerpay` |
| `CHAINERPAY_MERCHANT_STORE_ID` | Actual verified positive store ID; not supplied | Optional; invoice/store pinned on creation |
| `CHAINERPAY_LIVE_APPROVAL_REFERENCE` | Real merchant/category approval reference; not supplied | Not used for simulated payments |

`BLOB_READ_WRITE_TOKEN`, `ORDER_ENCRYPTION_KEY`, `ORDER_ADMIN_TOKEN` and `CRON_SECRET` remain server-only infrastructure credentials. Test deployments need access to their intended private Blob integration; the production store credentials are not automatically copied to preview. Legacy `CHAINERPAY_PUBLIC_KEY`/`CHAINERPAY_SECRET_KEY` are accepted only as a local/test compatibility fallback; they must be absent from production. No credentials belong in NEXT_PUBLIC variables, source, logs, API responses or Git.

## Merchant and product launch requirements

Connect a merchant-owned receiving wallet and complete ChainerPay's ownership confirmation. Enable USDT BEP-20 under the correct store. Confirm the merchant account is active, not suspended, and has an active plan/trial; test mode alone does not demonstrate live account eligibility. ChainerPay's terms place responsibility for sales, disclosures, taxes, refunds and applicable licenses on the merchant. Its AUP prohibits, among other things, illegal sales, stolen accounts/data, misleading sales and infringement. These policies do not certify CloudVaultly's individual catalog as approved.

Provider authorization remains required per variation in `data/internal/order-authorization.json`. Processor acceptance is independently recorded in `data/internal/chainerpay-approvals.json`: a genuine global `approvalReference` matching the server environment, plus entries keyed `<product-slug>:<variation-id>` with an actual `evidenceReference` (and `expiresAt` only if the approval expires). Both files currently contain no approved variations. Do not fabricate approvals, classify the entire account catalog as permitted from a test-key response, or enable offerings from a general availability statement.

Current prices, quantities, availability, stock reservations and limits remain validated server-side. Unknown inventory is never advertised as a verified count. Only available, provider-authorized and processor-accepted offerings may use live checkout.

## Merchant callback configuration

- Website: `https://cloudvaultly.com`.
- Webhook/notify URL: `https://cloudvaultly.com/api/payments/chainerpay/webhook/`.
- Success and cancel return URL: `https://cloudvaultly.com/orders/?order=<CV-order-ID>`; guest access capabilities/recovery codes remain required.
- Private fallback worker: `GET /api/internal/payments/chainerpay/`, Bearer `CRON_SECRET`. Default daily cron is Hobby-compatible; configure an approved 10-minute scheduler/supporting plan for frequent unattended reconciliation.
- Authenticated invoice recovery: `POST /api/admin/payments/chainerpay/reconcile/`, Bearer `ORDER_ADMIN_TOKEN`; independent retrieval of an existing invoice only, never arbitrary Paid or a new replacement invoice.

Set the ChainerPay store website/webhook to these URLs. Provider rules require notify_url to belong to the store's domain (exact hosting-platform host for previews). A preview sandbox needs its own matching merchant configuration; production must not be pointed at test records.

## Deployment and activation

Deployment of preparation is authorized; real payments are not. Deploy with both activation flags false, no production test keys, no invented live keys and existing marketplace design intact. Verify public pages, current checkout mode, protected backend routes and callback rejection while disabled.

Before enabling real payments, obtain the live keys/store identity, merchant and provider approvals, authoritative availability/inventory, and successful public sandbox webhook end-to-end tests. Production authentication and invoice creation cannot be reported verified without actual live credentials. Never make a real charge merely to test configuration; obtain separate explicit approval. Browser return flags do not confirm payment. Test simulations do not authorize fulfillment. See `chainerpay-test-results.md` for actual provider-backed sandbox evidence and remaining callback limits.

## Preparation validation (2026-12-01)

Strict TypeScript, production build, 102 unit tests, 105 browser tests, rendered SEO/URL audits, changed-file formatting and source/public-artifact credential scan passed. Current-key provider-backed sandbox tests passed exact payment, underpayment, expiry and duplicate-safe reconciliation using hosted test controls. No real funds or production orders were created. Live API authentication, live invoice creation and a publicly enabled end-to-end gateway callback remain unverified because live credentials, merchant identity/approvals and eligible live offerings are missing. The preparation release is deployed with both gateway activation flags false, so deployment does not imply live payment readiness.
