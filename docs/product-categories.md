# Product-based category navigation

The storefront uses All Products followed by the 16 product-family categories
specified by the owner. `data/product-categories.json` contains only safe category
identity metadata, generated from the master reconciliation by
`scripts/sync-product-categories.mjs`. `lib/product-categories.ts` derives published
counts and membership from the unchanged runtime catalog. No internal product
records or prices are exported by the generator.

Amazon SES is a separate category, matched by its existing product slug and
excluded from AWS category results. Alibaba Cloud and Atlantic Cloud have category
navigation entries but no published products; their internal, uncleared records
remain excluded. All Products renders the complete published catalog, including
in the homepage marketplace section. Existing grid/card styling is retained;
this intentional increase in product count makes that section longer.

The existing `Product.category` technical classification remains unchanged for
catalog integrity and structured data. Display labels, category discovery, product
comparison labels, and global/catalog search use the shared product-category
helpers. Search includes variation names. The hero is unchanged, including its
existing illustration and copy. Former generic category links outside the hero
now point to product categories or the specific service they describe.

Category controls retain their orange selection styling and hover transitions,
scroll horizontally without widening the page, and fade the result grid briefly
on category changes. Reduced motion disables the fade and smooth scrolling.
Stable category IDs are stored in the query string. A small Suspense-isolated URL
synchronizer keeps direct links and browser Back/Forward working while the full
product grid remains server rendered without JavaScript.

Validation covers all categories, exact catalog membership and counts, AWS/SES
separation, empty states, query links, reload/history, variation-name search,
mobile/tablet scrolling, and the existing commerce/animation checks. Homepage
geometry tests preserve exact hero bounds and unrelated section sizes; they
account for the intentionally longer marketplace and independently rounded
quarter-pixel coordinates when checking downstream positions.
