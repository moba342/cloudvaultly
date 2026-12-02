# Seller-checkout design review — 2026-12-03

GATE: DONE (owner approved publishing all changes). The last design run retained 30 findings (round 2 of 3). Functional validation is reported separately in the commerce documentation.

The supplied four-step transactional checkout is implemented with existing CloudVaultly typography, black surfaces and orange accent. No new palette, brand identity, illustration, homepage section or product design was introduced. Voice: practical instructions, exact prices, no unverified payment or fulfillment claims.

The first design pass identified hidden network radios and overlapping hit areas. They were replaced with visible, keyboard-focusable native radio controls. The second pass cleared those two findings. Browser checks cover 320, 390, 768, 820, 1024 and 1440px; the selected TRC20 control has opacity 1 and a visible solid focus outline. Desktop and mobile screenshots were visually inspected.

The remaining 30 findings predominantly require full-screen marketing heroes, one-screen sections, mandatory illustrations/dealt moments and edge-aligned headings without form-panel padding. These conflict with the requested stacked checkout and unchanged header/footer. Existing skip-link and bundled animation checks also assume the skill's standalone HTML structure. They are retained as open findings, not hidden or described as passing; the scope was not expanded to redesign protected pages. No new waivers were added. The sole applicable existing waiver is motion-layer: Next.js bundles the preserved animation CSS rather than loading the skill's standalone file.

No stock, delivery guarantee, customer testimonial or paid-order claim was invented. Provider mainnet health was checked read-only; no real transfer was made, no merchant verification was submitted, and no Telegram message was sent. No new external assets or client artwork are required. Canonical origin remains cloudvaultly.com.

## Exact final gate output

```text
gate: checking http://127.0.0.1:4177/checkout/?buy=aws-vcpu-accounts&variation=option-01&quantity=1; this takes a few minutes on a CPU Chrome
gate: 30 FAIL open
  FAIL hero-fill        form#checkout-form > section.cHyWIW_panel:nth-of-type(1) "Contact details"  [1440, 390]
       the next section shows on the first screen: it starts at 386px on a 900px screen (the hero ends at 354px)
       fix: let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load
  FAIL card-visual      form#checkout-form > section.cHyWIW_panel:nth-of-type(2) > fieldset.cHyWIW_networks "USDT   [1440]
       3 cards hold only text: no picture, icon, UI fragment or effect in any of them
       fix: give the cards a visual: an inset panel with a UI fragment, a photograph or real icons
  FAIL cta              main#main > div.wrap.page-body > header.cHyWIW_heading  [1440, 390]
       the hero has no button (the nav's does not count)
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL cta              form#checkout-form > aside.cHyWIW_panel "Order summary"  [1440, 390]
       the last section before the footer ends with no button
       fix: add the action: a button in the hero, one on every priced item, one in the closing section
  FAIL copy-headings    h2#usdt-method-title "USDT payment method"  [1440]
       "USDT payment method" names no product, part, place or section (2 headings like it; at most one brand line per page) (and 1 more like it: "Verify your payment")
       fix: name the thing in every heading: the product, a part, the place or a section noun
  FAIL section-gaps     form#checkout-form > aside.cHyWIW_panel / footer.site-footer  [1440, 390]
       190px between these sections, +136% against the median 81px of gaps at a change of ground
       fix: use one gap between sections (all within 25% of each other)
  FAIL moment-none      (the page)  [1440]
       a software page (<meta name="site-kind"> (<meta name="page-type"> says software)) deals no moment: every kind carries one, two on a long page (moments.md)
       fix: deal one (moments.mjs pick --page software) and mount it in its own section
  FAIL hero-screen      main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the hero ends at 2880px on a 900px screen, 1980px below the fold: it ends at the fold, 1px either way (SR-1)
       fix: make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter
  FAIL section-height   footer.site-footer "Cloud infrastructure.Considered from eve"  [1440]
       the section is 445px tall (0.5 screens), 455px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
       fix: set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit
  FAIL section-height   main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the section starts at 80px, 80px below the screen grid (0 x 900px): sections start on whole screens (SR-2)
       fix: make every section above it exactly one or two screens tall, so this one starts on a whole screen
  FAIL one-section      h2#request-summary-title "Order summary"  [1440]
       the screen at scroll 2425px (the top of section 2) shows 375px of section 1 and the heading of section 1 whole and the content of 2 sections, over 24px each beside section 2: a screen shows one section (another may peek 
       fix: make each section exactly one screen or two, so a screen shows one section and no neighbour peeks
  FAIL one-section      main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-section      form#checkout-form > section.cHyWIW_panel:nth-of-type(1) "01Contact detailsEnter your emai  [1440]
       a band: a box 100% of the section wide on a ground of its own that holds the heading or the intro: the section's own ground is the band (SR-4)
       fix: put every block of <main> in a <section>, and give a band its own section instead of a ground inside one
  FAIL one-heading      h2#contact-details-title "Contact details"  [1440]
       the hero holds an h2 (5): its heading is the h1, and an h2 opens the next section (SR-5)
       fix: give each section one h2, first in its .wrap, and the hero only its h1
  FAIL container-edges  a.skip-link "Skip to content"  [1440]
       a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  footer.site-footer "Cloud infrastructure.Considered from eve"  [1440]
       a <footer> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  main#main > div.wrap.page-body "{"@context":"https://schema.org","@type""  [1440]
       the section needs exactly one in-flow child .wrap (it has 3 in-flow children, 0 .wrap) (SR-6)
       fix: build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing
  FAIL container-edges  form#checkout-form > section.cHyWIW_panel:nth-of-type(2) > fieldset.cHyWIW_networks > labe  [1440]
       1 text block starts on a left line at x 485, 385px from the container's left: text starts on the container's left, or on one split line (x 627, 732, 837) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  section.cHyWIW_panel:nth-of-type(4) > article.cHyWIW_requestProduct > div > p "AWS Free Tr  [1440]
       1 text block starts on a left line at x 209, 109px from the container's left: text starts on the container's left, or on one split line (x 627, 732, 837) (SR-6)
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL container-edges  section.cHyWIW_panel:nth-of-type(1) > div.cHyWIW_sectionTitle > div > p "Enter your email   [1440]
       4 text blocks start on a left line at x 173, 73px from the container's left: text starts on the container's left, or on one split line (x 627, 732, 837) (also "Select the network you plan to u", "Already sent USDT? Enter
       fix: start the text on the container's left, or on the one split line every split shares
  FAIL row-lines        form#checkout-form > section.cHyWIW_panel:nth-of-type(1) > div.cHyWIW_fields "Your nameEma  [1440]
       a row of 2 items: its first item starts at 129px, the container's left line at 100px; its last item ends at 1311px, the container's right line at 1340px (2px either way) (SR-7)
       fix: start the row's first item on the container's left line and end its last on the right line, every item one height
  FAIL edge-left        div.wrap.page-body h2 "Contact details"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Enter your email so the seller c"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "USDT payment method"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Select the network you plan to u"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Verify your payment"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Already sent USDT? Enter your tr"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body h2 "Review & contact the seller"  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "Your request is ready to review "  [1440, 390]
       starts at x 173; the lines are 100 and the column starts
       fix: start it on the .wrap left line
  FAIL edge-left        div.wrap.page-body p "AWS Free Trial accounts"  [390]
       starts at x 99; the lines are 20 and the column starts
       fix: start it on the .wrap left line
  WAIVED motion-layer html[data-motion]: The original motion CSS is imported through the Next.js root layout and bundled by Turbopack. Byte-for-byte preservation tests and browser interaction checks verify the existing motion layer.
  waiver ignored (matches no open finding): effect-kind "section.process-section"
  waiver ignored (matches no open finding): hero-enter "section.hero"
  waiver ignored (matches no open finding): row-lines "div.catalog-tabs"
  waiver ignored (matches no open finding): card-layout "div.product-grid"
  19 WARN (not blocking), first: flush h2#contact-details-title "Contact detail; flush h2#usdt-method-title "USDT payment metho; flush form#checkout-form > section.cHyWIW_pane; flush h2#verify-transfer-title "Verify your pa; flush h2#review-request-title "Review & contac
A FAIL you judge false: add {"check": "<id>", "target": "<its where, enough to name that one finding>", "reason": "<why, 12+ characters>"} to .taste-skill/waivers.json (one finding each, 5 at most, never for kit-edited or checker-gaming); it goes in your report. Never edit the kit's files or hide the page from the checker.
GATE: FAIL 30 (round 2 of 3)
```

## Non-blocking checker warnings

The original form padding, field hierarchy, protected footer and requested transactional copy remain. These warnings were retained to preserve that scope.

- 1440px · flush: its first line sits 29px under the top edge of section.cHyWIW_panel:nth-of-type(1), where the ground changes (h2#contact-details-title)
- 1440px · flush: its first line sits 29px under the top edge of section.cHyWIW_panel:nth-of-type(2), where the ground changes (h2#usdt-method-title)
- 1440px · flush: its last line sits 29px above the lower edge of section.cHyWIW_panel:nth-of-type(2), where the ground changes to section.cHyWIW_panel:nth-of-type(3) (form#checkout-form > section.cHyWIW_panel:nth-of-type(2) > div.cHyWIW_receivingWallet)
- 1440px · flush: its first line sits 29px under the top edge of section.cHyWIW_panel:nth-of-type(3), where the ground changes (h2#verify-transfer-title)
- 1440px · flush: its first line sits 29px under the top edge of section.cHyWIW_panel:nth-of-type(4), where the ground changes (h2#review-request-title)
- 1440px · flush: its first line sits 28px under the top edge of aside.cHyWIW_panel, where the ground changes (h2#request-summary-title)
- 1440px · flush: its button sits 29px above the lower edge of aside.cHyWIW_panel, where the ground changes to the footer (form#checkout-form > aside.cHyWIW_panel > a.btn.secondary)
- 1440px · nav: the nav is lopsided: its last item ends 18px inside the content's edge (1340px), while its first starts on the other edge (header.site-header.nav > div.wrap.nav-bar > div.nav-actions > a.cart-button)
- 1440px · copy-headline: the h1 has 1 word (2 to 8 read at a glance) (div.wrap.page-body > header.cHyWIW_heading > div > h1)
- 1440px · copy-buttons: "Prepare order request" does not start with a verb (book, buy, try, start, get, see...) (form#checkout-form > section.cHyWIW_panel:nth-of-type(4) > button.btn.primary)
- 1440px · copy-actions: the main action "Prepare order request" does not read word for word the same in the nav or hero and the closing section ((the page))
- 1440px · off-grid: the section's heading starts at 129px, 29px off the page margin (100px), and no other section starts there (h2#request-summary-title)
- 1440px · nav-family: the nav's links come in 3 sizes (14, 13, 16px) (header.site-header.nav)
- 1440px · copy-length: 1 section over 90 words a screen outside the UI mocks ("Verify your payment" 95); 57 words a screen across the page (342 words in 6 screens): a tech page says it in about 80 or fewer (form#checkout-form > section.cHyWIW_panel:nth-of-type(3))
- 1440px · one-screen: 4 sections are shorter than the screen, so the next one's heading or picture shows with them: "Contact details" is 534px of the 820px under the nav, and "USDT payment method" shows below it ("USDT payment method", "Verify your payment", "Review & contact the") (form#checkout-form > section.cHyWIW_panel:nth-of-type(1))
- 1440px · moment-none: a software page (<meta name="site-kind"> (<meta name="page-type"> says software)) deals no moment: every kind carries one, two on a long page (moments.md) ((the page))
- 390px · nav: the nav is lopsided: its last item ends 10px inside the content's edge (370px), while its first starts on the other edge (header.site-header.nav > div.wrap.nav-bar > div.nav-actions > button.icon-button.mobile-toggle)
- 390px · tap-size: a 32x30px tap target: under the 44px a phone needs (main#main > div.wrap.page-body > nav.breadcrumbs > a)
- 390px · tap-size: a 24x30px tap target: under the 44px a phone needs (div.wrap.page-body > nav.breadcrumbs > span:nth-of-type(1) > a)
- 390px · section-gaps: uneven space at the edge of a band: 45px outside its edge, 21px inside it (the space on either side of a change of ground reads as one gap only when the two match) (main#main > div.wrap.page-body > header.cHyWIW_heading / form#checkout-form > section.cHyWIW_panel:nth-of-type(1))
- 390px · nav-family: the nav's links come in 2 sizes (13, 16px) (header.site-header.nav)

## Check limits

The design checker quick pass did not exercise: scroll-linked (stepping), scroll-reveal (the reveal walk; IntersectionObserver reveals are read), hover-spill, hidden-visual, loop-pause, forms, reduced-motion, the dead-IntersectionObserver walk (hidden content is read with scripts off and under reduced motion), hover-move. The repository browser suite separately exercises forms, navigation, reduced motion, scrolling and cart/payment state. No new performance score is claimed.

- 320px tap-size: a 32x30px tap target: under the 44px a phone needs (main#main > div.wrap.page-body > nav.breadcrumbs > a). Existing shared breadcrumb styling is preserved.
- 320px tap-size: a 24x30px tap target: under the 44px a phone needs (div.wrap.page-body > nav.breadcrumbs > span:nth-of-type(1) > a). Existing shared breadcrumb styling is preserved.

## Release approval

The owner instructed “deployed all”. The finish gate was closed with that explicit release approval. The 30 remaining findings above are retained transparently; no unrelated design changes were made.
