# Page-level SEO and homepage Hero

Historical record of the initial rollout. See [the master-keyword implementation](master-keyword-implementation.md) for the current keyword and apex-domain changes.

## Scope and preservation

The new text-led Hero follows the owner's dark direction, existing orange/cyan colors and typography. It has a factual published-product badge, two browse links, finite decorative motion and service information instead of invented delivery averages, uptime or replacement guarantees. The product collection remains below it with an h2. Header, footer, other homepage sections, illustrations and product-page layouts are preserved.

`data/seo-keywords.json` assigns one distinct primary keyword to each of 41 indexable URLs: eight general pages, 20 products and 13 provider pages. Every entry includes secondary, semantic, long-tail, commercial and applicable product-buying terms, intent, title, description, H1 and opening content. Sixteen category query filters retain the catalog canonical and are not separate indexable landing pages. No new products or indexed variation URLs were introduced.

The latest instruction to preserve product pages takes precedence over the attached brief's broad product-copy rewrite. Existing product body, variation descriptions, names, IDs, specifications and prices are unchanged. Product metadata targets existing visible content and uses each product's existing illustration for social sharing. Decorative image alt text remains empty where adjacent text already identifies the product; social-image alt text is product-specific.

## Technical changes

- Page-specific title, description, canonical, Open Graph and Twitter metadata replace inherited generic descriptions. The baseline had one description repeated across Home, Providers, FAQ, Contact and Compare.
- The default canonical origin is the current production website; future brands must set `NEXT_PUBLIC_SITE_URL`.
- Organization/WebSite identity and breadcrumb JSON-LD use only existing brand information. Product Service markup remains; Offer data is not invented for unavailable purchasing.
- Cart, checkout, orders, policies and retired aliases remain noindex. Animation-library demo documents receive X-Robots-Tag noindex through matching Vercel and local production-server rules. Product images remain indexable.
- `AGENTS.md` records the permanent SEO and Hero requirements.

## Verification

`npx tsc --noEmit`, `npm run build`, `npm run test:seo`, `npm test` and `npm run test:browser` passed: 23 unit tests and 52 browser tests, without skips. Browser checks cover every indexable page's rendered H1, metadata and keyword strategy, responsive layouts, no-script rendering, reduced motion, exact catalog prices and marketplace behavior.

The audit measures primary/secondary/semantic terms in main content, including genuine expandable FAQ answers, excluding scripts and shared header/footer text. Long-tail/commercial/buying terms are checked across that content and metadata. Keyword assignments are editorial relevance choices, not search-volume research. Actual search cannibalization requires Search Console query and landing-page data; zero duplicate primary assignments is only a static collision check.

Buy-now and for-sale phrases remain deferred until provider authorization, inventory and payment processing are verified. No transactions, successful payments, inventory or delivery guarantees were fabricated.

See [audit.md](audit.md), [audit.json](audit.json) and [before.json](before.json). No local commit was created.

## References

- [Google: supported metadata](https://developers.google.com/search/docs/crawling-indexing/special-tags): a keyword database must guide real content; a meta-keywords tag is not a Google ranking signal.
- [Google: noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing): noindex can be sent as an HTTP response header.
- [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json): production response-header rules.
