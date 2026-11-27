# Production launch reconciliation

Reconciled on 2026-11-28 (Asia/Dhaka) against the supplied `AGENTS (1).md`.
The root contributor guide did not previously contain the 90-record appendix.
The internal structured record is `data/internal/master-catalog.json`.

## Catalog result

- 68 owner-confirmed priced account variations already exist in the runtime catalog.
- All 68 names, IDs, USD prices, descriptions, and existing specifications are preserved.
- 22 Appendix B records were missing from the repository's internal reconciliation;
  they are now restored with exact source slugs and integer-cent prices.
- The resulting internal master contains 90 records. Six existing quote-only service
  groups are separate and unchanged.
- Appendix B explicitly says these 22 records are **not cleared for publication**.
  They are not imported into the storefront, emitted as routes, copied to public
  assets, or included in the sitemap. Automated checks enforce this boundary.
- Source specifications, delivery windows, and guarantees are retained as unverified
  historical source claims, not current stock or capability evidence.
- Reference: `lib/products.ts` at repository commit
  `a55e3011144e3879d21855e44e32e29ad83d8f2a`. No competitor prices replace owner prices.

## Restored internal records

| Record                     | Source ID              | USD price |
| -------------------------- | ---------------------- | --------: |
| AWS 1K Credit              | `aws-1k-credit`        |      $250 |
| GCP $400 Credit            | `gcp-400-credit`       |       $70 |
| GCP 1K Credit              | `gcp-1k-credit`        |      $199 |
| Azure 1K Credit            | `azure-1k-credit`      |      $199 |
| Azure 25K Credit           | `azure-25k-credit`     |    $1,999 |
| DigitalOcean Close Port 25 | `do-close-port-25`     |       $50 |
| DigitalOcean Open Port 3   | `do-open-port-3`       |       $99 |
| DigitalOcean Open Port 10  | `do-open-port-10`      |      $199 |
| DigitalOcean Open Port 25  | `do-open-port-25`      |      $299 |
| Vultr $300 Credit          | `vultr-300-credit`     |       $99 |
| Oracle New Account         | `oracle-new`           |       $40 |
| Oracle Old Account         | `oracle-old`           |       $90 |
| Oracle Upgraded Account    | `oracle-upgraded`      |      $130 |
| Alibaba Personal           | `alibaba-personal`     |       $50 |
| Alibaba Business           | `alibaba-business`     |       $90 |
| Hetzner 5 Server Limit     | `hetzner-5-server`     |       $45 |
| Hetzner 10 Server Limit    | `hetzner-10-server`    |       $90 |
| Hetzner 25 Server Limit    | `hetzner-25-server`    |      $190 |
| Hetzner 100 Server Limit   | `hetzner-100-server`   |      $999 |
| Hetzner Old Account        | `hetzner-old`          |      $180 |
| Atlantic Free Trial        | `atlantic-free-trial`  |       $50 |
| Atlantic Port 25 Open      | `atlantic-port25-open` |      $199 |

## Integrations still required

The user selected another payment processor but has not named it or supplied its
integration documentation. No inventory/order service, authorization evidence,
payment credentials, webhook configuration, or order database is present.

To finish direct purchasing, supply the processor's official integration details
and configure sandbox/live credentials securely, along with authoritative stock
and authorization records and the inventory/order backend endpoint or hosting
configuration. A real implementation needs server-side price validation and stock
reservation, signed idempotent payment webhooks, persisted orders, fulfillment
updates, and authenticated order lookup. The current static Next.js export has no
server API runtime; these services must be deployed separately or the hosting
architecture must be extended as part of that integration.

The storefront continues to display truthful unavailable purchasing and live-order
lookup states, with the existing request-draft flow available. No payments,
authorization, inventory, delivery, or order confirmations are simulated.

## Public access

Use the supported Sites `public` access setting for this project, as explicitly
requested. Verify the deployed release using a new browser context without stored
cookies, authentication headers, or the service-access token. Access-policy changes
may require a production deployment before anonymous HTTP checks reflect them.
