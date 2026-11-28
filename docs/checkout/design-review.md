# Checkout design review

GATE: FAIL 16 (marketing-template checks; not represented as a pass).

The skill was applied to typography, spacing, field labels, optional-field errors, authentic product/provider assets, finite motion, keyboard controls and responsive review. The populated checkout was visually inspected at desktop and mobile sizes; browser tests cover 1440, 1024, 820, 768, 390 and 320 pixels.

The generic marketing-page gate opens an empty cart and asks for a full-screen hero, a creative scrolling moment, full-screen sections/footer and its starter's header/main/footer class structure. Those changes would turn a checkout utility into a landing page and change the preserved shared website shell. The existing site's spacing, header/footer, skip link and empty-cart composition remain in place. No kit file or checker was edited, and findings were not hidden from the tool. See `design-gate.txt` for every original finding and warning.

Open heuristic findings: hero-fill; flush above the progress rule; hero CTA; empty-state/footer section gap; missing creative moment; exact hero-screen height; two section-height findings; two one-section findings; empty-state H2 in the detected hero; five container-edge findings concerning the existing skip link, footer, main wrapper and centered empty-state text. These are recorded rather than claiming that a marketing-template check validates an interactive cart state. Functional, noindex, privacy, pricing, quantity and responsive checks are verified separately against populated checkout states.

No stock photos, invented customer proof, new logos, decorative effects or additional marketing sections were introduced. The palette, Outfit type, global navigation/footer, existing illustrations and product pages remain unchanged.
