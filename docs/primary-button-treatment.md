# Primary button treatment

The owner supplied corner/drawer CSS and selected **all primary buttons** for application. The scoped rules at the end of `app/globals.css` apply to existing `.btn.primary` anchors and buttons without changing component markup, accessible labels, destinations, submit handlers or cart logic.

The treatment includes a glazed orange surface, embossed text, four platinum corner brackets, upper/lower drawer layers, hover expansion, keyboard focus and press feedback. CSS pseudo-elements are decorative, contain no text and ignore pointer events. Existing dimensions and fonts are retained; the supplied fixed minimum width is omitted so compact product controls remain responsive. The primary radius is 16px as supplied. Secondary buttons retain their existing styling.

The supplied yellow drawer color, hue rotation and font stack are adapted to the existing orange palette and inherited Outfit font. Reduced-motion users get no transforms or transitions; disabled primary controls show no interactive decoration. The original animation source files are unchanged. This explicitly requested button treatment overrides only the previous primary-button hover treatment.

Validation includes production build/type checking, stylesheet import checks, existing marketplace/browser regression tests, and dedicated hover, keyboard navigation, reduced-motion and 320px cart-action tests. The earlier logo/image-generation plan remains unimplemented pending approval.

Final validation: TypeScript and production build passed without CSS import warnings; 22 unit tests and 40 browser tests passed with zero failures/skips. Targeted Prettier and diff checks passed. The reduced-motion pseudo-element override matches the hover selector specificity, preventing decorative expansion when reduced motion is enabled. Product data, component markup and animation vendor files are unchanged.
