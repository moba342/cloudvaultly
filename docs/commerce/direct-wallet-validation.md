# Direct wallet release validation — 2026-11-29

The owner approved direct live USDT receiving instructions and deployment. NOWPayments HTTP clients, payment creation endpoints, callback routes and required processor keys were removed from the active app. Pure legacy payment-record tests remain for compatibility; they cannot initiate real processor calls.

## Actual checks

- Production build and strict TypeScript: passed.
- Unit tests: 74 passed, zero failed/skipped.
- Browser tests: 97 passed, zero failed/skipped.
- SEO and URL audits: zero errors; all 41 indexable pages covered.
- Targeted formatting: passed. The three previously documented formatting warnings in untouched homepage/test files are outside this change.
- Preservation: 224 catalog, design, SEO and asset files match the published baseline exactly.
- Real encrypted storage and ETag/stock diagnostics: passed in isolated temporary journals. The local app was started, private order access verified, and unauthorized purchases rejected. No production customer record was modified.
- Merchant-reviewed payment recording: unit-tested with explicit fixtures for recipient/network/full amount, duplicate transactions, repeated review and stock conflicts. Only command help was run against the real environment; no real payment was attested or fabricated.
- Removed payment routes return 404/405; there is no customer-facing mark-paid control or payment-provider client.

## Active configuration and limits

The approved BEP-20 receiving address is 0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6. Merchant pricing is the same numerical USDT amount as the USD catalog price (15 USD requires 15 USDT). This rule was expressly approved and is not a market exchange-rate claim.

TRC20 is disabled until the owner supplies an actual TRON address. Never publish an invented address or relabel the BSC address as TRON.

Manual wallet receiving is enabled, but payment verification is manual. Orders remain pending/unpaid until an authenticated merchant records independently checked receipt through the documented private operator command. Product authorization records are still absent, so current public offerings remain gated from real order acceptance. Do not describe this release as all products being eligible or automatic blockchain payment confirmation.

The owner authorized publishing this update. No local Git commit, force push or agent-initiated funds transfer is permitted. See direct-wallet-payments.md for the merchant workflow and safeguards.
