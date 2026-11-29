# ChainerPay test integration

Official documentation: https://chainerpay.com/docs (reviewed 2026-11-30).

The owner supplied a public `pk_test_` key and approved test-mode USDT on BNB Smart Chain (BEP-20). It is stored only in ignored `.env.chainerpay.local`, with mode 0600; no secret was supplied. This file is not automatically loaded by Next.js. Configure environment variables intentionally on the test server. No live payment capability is claimed.

## Setup

1. In ChainerPay Stores → API keys, obtain the matching test secret. Set CHAINERPAY_PUBLIC_KEY and CHAINERPAY_SECRET_KEY server-side, never in chat, Git or NEXT_PUBLIC variables.
2. Use a separate test deployment/environment and ORDER_STORE_NAMESPACE=sandbox/chainerpay with the existing private Blob/encryption credentials. Initialize that namespace using scripts/initialize-orders.mjs. Never point test checkout at production orders. Existing eligibility/inventory records still apply; no authorization records are fabricated.
3. Set CHAINERPAY_MODE=test and CHAINERPAY_ENABLED=true only after setup. Live keys/mode are rejected. Configure the ChainerPay store website to https://cloudvaultly.com and webhook to https://cloudvaultly.com/api/payments/chainerpay/webhook/. The provider restricts notify_url to the store domain.
4. Submit an eligible test order, save the private recovery code, and choose Continue to ChainerPay test checkout. Use ChainerPay's test payment controls, not real funds. The hosted checkout returns to the private order surface. Refresh status after the signed callback arrives; redirects cannot mark Paid.

## Security and behavior

Server-calculated order totals determine invoice amounts. No customer name/email/access code is shared with ChainerPay. Signed requests use exactly timestamp/newline/method/newline/path/newline/raw body. Exact request replay is idempotent; the creation timestamp/body are durably saved before sending. If a response is lost, retry the same order within four minutes. After that, reconcile the invoice with the provider and stored request reference; do not create another invoice or release stock. A production-grade operator reconciliation tool is needed before expanding beyond this gated test rollout.

The webhook verifies v1 HMAC-SHA256 over timestamp + '.' + raw body, timestamp freshness, delivery/event headers and test mode. It independently fetches the invoice with the merchant API and matches the saved store/invoice/order, USD total, fixed USDT BEP-20 quote and recipient. Paid/overpaid requires the entire quoted crypto amount, a valid transaction hash and 15 confirmations. Provider tolerance does not permit automatic short-payment fulfillment. Duplicate callbacks commit payment/stock once. Failed/underpaid/expired notifications never mark Paid or automatically release uncertain reservations. Only independently reconciled paid test invoices become test-confirmed; they do not trigger live Telegram alerts or fulfillment.

Current integration is test-only. The public key alone cannot create signed invoices or verify callbacks. Real provider end-to-end tests require the missing secret, initialized isolated storage, eligible test offerings and a deployed public callback. Offline fixtures do not prove a connected merchant account. Live activation requires separate credentials, approval and a reviewed live reconciliation/operations workflow.

For an isolated test deployment, set CHAINERPAY_SITE_ORIGIN to its exact public HTTPS origin (no trailing slash) and set the ChainerPay store website/webhook to that host. Invoice return/cancel/webhook URLs use this server-configured origin. The default is https://cloudvaultly.com; preview deployments need their own explicit origin and publicly reachable callback.
