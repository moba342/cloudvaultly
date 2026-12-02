# Checkout stylesheet adaptation

The supplied checkout/invoice/seller CSS was adapted to the existing CSS module and markup. Only the checkout opts into the compact readonly wallet textarea (`rows={1}`, content sizing, 48px minimum height). Existing cart and private-order styles are retained. No global styles, fonts, catalog, payment backend, credentials or routes changed.

The adaptation adds a 340px desktop summary, compact panels and progress steps, section icon boxes, payment-option styling, responsive fields, readable wrapping addresses, and 44px product-link touch targets. Every added color literal already existed in the original stylesheet; the global black/orange palette and Outfit font remain unchanged. Foreign CloudVerida typography, palette, unsupported wallet/QR UI and missing global imports were not introduced.

## Validation

- Production build and TypeScript: passed.
- Unit tests: 102 passed.
- Full browser suite: 105 passed. After the final touch-target/alignment refinement, the build, TypeScript and all 27 checkout/payment browser checks were rerun successfully.
- Palette/font invariants and full wallet-address visibility: passed at 1440, 1024, 820, 768, 390 and 320px.
- SEO/URL audits and changed-file formatting: passed.
- Desktop and mobile screenshots reviewed under `shots/checkout/`.

## Visual skill gate

GATE: FAIL — 44 findings remain. The checker applies marketing landing-page rules (full-screen hero, promotional CTA, dealt visual moment, screen-height sections and page-wide text-edge alignment) to a multi-panel checkout. These would require changes to the existing header/footer, checkout content or the supplied padded-card hierarchy. The owner-supplied WhatsApp number is also flagged despite being confirmed repository content. Those changes are outside this stylesheet integration. The genuine product-link tap-size issue and purchase/actions alignment were fixed. No checker files were edited and no new waivers were added.

The existing motion-layer waiver is retained: the original motion styles are bundled through Next.js and verified by the repository's preservation/browser tests. Non-blocking warnings remain in the exact report below. No new business facts, assets, names or testimonial claims were introduced.

## Exact checker output

```text
gate: 44 FAIL open (page unchanged since the last run: results reused, not a new round)
  FAIL hero-fill        main#main > div.wrap.page-body > ol.cHyWIW_steps "01 Order details 02 Payment 03 Confirmat  [1440, 390]
       the next section shows on the first screen: it starts at 411px on a 900px screen (the hero ends at 354px)
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL flush            div.wrap.page-body > header.cHyWIW_heading > div > p:nth-of-type(2) "Review your products,  [1440]
       its last line sits 4px above the rule on top of ol.cHyWIW_steps
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL nav              header.site-header.nav  [1440]
       the nav has no bar, and its pieces sit past the content's edges (100-1322px against 100-974px)
       fix: make the nav one bar from the content's left edge to its right edge, with every link and action inside it
  FAIL cta              main#main > div.wrap.page-body > header.cHyWIW_heading  [1440, 390]
       the hero has no button (the nav's does not count)
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta              form#checkout-form > section.cHyWIW_panel.cHyWIW_confirmation "Order confirmation"  [1440, 390]
       the last section before the footer ends with no button
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL copy-headings    h2#customer-details-title "Your details"  [1440]
       "Your details" names no product, part, place or section (2 headings like it; at most one brand line per page) (and 1 more like it: "Purchase information")
       fix: name the thing in every heading: the product, a part, the place or a section noun
  FAIL section-gaps     form#checkout-form > section.cHyWIW_panel.cHyWIW_confirmation / footer.site-footer  [1440, 390]
       203px between these sections, +165% against the median 77px of gaps at a change of ground
       fix: use one gap between sections (all within 25% of each other)
  FAIL phone-number     form#checkout-form > section.cHyWIW_panel.cHyWIW_confirmation "+1 251 353 2578"  [1440]
       a phone number in international format: "+1 251 353 2578"; a visitor can dial it and reach a stranger (and 1 more like it: form#checkout-form > section.cHyWIW_panel.cHyWIW_confirmation > a.cHyWIW_continue:nth-of-type(2))
       fix: drop the number and its tel: link (a "Request a call" form may stand in), unless the brief gives the number
  FAIL moment-none      (the page)  [1440]
       a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
       fix: deal one (moments.mjs pick --page software) and mount it in its own section
  FAIL hero-screen      main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the hero ends at 2285px on a 900px screen, 1385px below the fold: it ends at the fold, 1px either way (SR-1)
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height   footer.site-footer "Cloud infrastructure.Considered from eve"  [1440]
       the section is 445px tall (0.5 screens), 455px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height   main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the section starts at 80px, 80px below the screen grid (0 x 900px): sections start on whole screens (SR-2)
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL one-section      main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the screen at scroll 1800px (stride 2) shows 405px of section 1 and the content of 2 sections, over 24px each beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-heading      h2#checkout-summary-title "Order summary"  [1440]
       the hero holds an h2 (4): its heading is the h1, and an h2 opens the next section (SR-5)
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges  a.skip-link "Skip to content"  [1440]
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  footer.site-footer "Cloud infrastructure.Considered from eve"  [1440]
       a <footer> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the section needs exactly one in-flow child .wrap (it has 4 in-flow children, 0 .wrap) (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  h2#customer-details-title "Your details"  [1440]
       6 text blocks start on a left line at x 185, 85px from the container's left: text starts on the container's left, or on one split line (x 627, 732, 837) (also "Optional for a local request dra", "Payment method", "Direct
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  h2#checkout-payment-title "Payment method"  [1440]
       the h2 starts 85px right of the container's left: every h1 and h2 starts on it, 2px either way (and 3 more like it: "Order confirmation", x 129, "Order summary") (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL row-lines        form#checkout-form > section.cHyWIW_panel:nth-of-type(1) > div.cHyWIW_fields "Full name (o  [1440]
       a row of 2 items: its first item starts at 129px, its column's left line at 100px; its last item ends at 945px, its column's right line at 974px (2px either way) (SR-7)
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL split-pair       main#main > div.wrap.page-body > div.cHyWIW_layout "YOUR CONFIGURATIONOrder summary1 items  [1440]
       the split's columns are off the page's one pair of lines: its right column starts at x 1000, on none of the split lines 627 (k=5), 732 (k=6), 837 (k=7) (SR-8)
       fix: start every split's right column on one shared line (wrap.left + k x (width + 24) / 12, k 5, 6 or 7; 6 on a place page) and end the left one 24px before it
  FAIL flush            form#checkout-form > div.cHyWIW_actions > button.btn.primary "Download quote request"  [390]
       its first line sits 0px under the top edge of div.cHyWIW_actions, where the ground changes
       fix: give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)
  FAIL no-visual        form#checkout-form > section.cHyWIW_terms "Purchase information"  [390]
       no picture, effect or mock in this section; a feature section needs a visual
       fix: give the section a visual: a UI fragment on a ground, real icons, or a photograph that fits
  FAIL edge-left        div.wrap.page-body p.eyebrow "YOUR CONFIGURATION"  [1440, 390]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Order summary"  [1440, 390]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h3 "AWS vCPU Accounts"  [1440, 390]
       starts at x 1109; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p.cHyWIW_variation "AWS Free Trial accounts"  [1440]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body dl.cHyWIW_totals "Configurations1Tax & service fee"  [1440]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p.cHyWIW_note "This is the catalog subtotal, no"  [1440]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p.cHyWIW_note "Direct ordering is not available"  [1440]
       starts at x 1029; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Your details"  [1440]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Optional for a local request dra"  [1440]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p.cHyWIW_note "Keep passwords, API keys and ide"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Payment method"  [1440, 390]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Direct USDT wallet transfer."  [1440, 390]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h3 "Direct USDT payment"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Pay directly to the receiving wa"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Send USDT on BNB Smart Chain (BE"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Merchant pricing: a $15 order re"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Order confirmation"  [1440, 390]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Your saved order receipt will ap"  [1440, 390]
       starts at x 185; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body dl.cHyWIW_statusRows "Order statusNo order placedOrder"  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p.cHyWIW_note "No order has been submitted for "  [1440]
       starts at x 129; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL lines            page  [1440, 390]
       headings and leads start on 3 lines (x 100, 1029, 185); the page has 100 and one split line
       fix: put the block on the .wrap lines or the grid columns
  WAIVED motion-layer html[data-motion]: The original motion CSS is imported through the Next.js root layout and bundled by Turbopack. Byte-for-byte preservation tests and browser interaction checks verify the existing motion layer.
  waiver ignored (matches no open finding): effect-kind "section.process-section"
  waiver ignored (matches no open finding): hero-enter "section.hero"
  waiver ignored (matches no open finding): row-lines "div.catalog-tabs"
  waiver ignored (matches no open finding): card-layout "div.product-grid"
  25 WARN (not blocking), first: flush main#main > div.wrap.page-body > ol.cHyW; flush aside.cHyWIW_summary > div.cHyWIW_summar; flush form#checkout-form > section.cHyWIW_pane; flush form#checkout-form > section.cHyWIW_pane; pinned main#main > div.wrap.page-body > div.cHy
A FAIL you judge false: add {"check": "<id>", "target": "<its where, enough to name that one finding>", "reason": "<why, 12+ characters>"} to .taste-skill/waivers.json (one finding each, 5 at most, never for kit-edited or checker-gaming); it goes in your report. Never edit the kit's files or hide the page from the checker.
GATE: FAIL 44 (round 2 of 3)

```
