# Temporal Resonance visual refresh

`DESIGN.md` is an exact copy of the supplied document. Its contents are reference material; the owner's instruction to preserve the existing structure, layout, and animations takes precedence over its composition, audio-interface, and WebGL instructions.

## Applied styling

- Primary orange `#FF7E00`, accent cyan `#00F0FF`, black `#000000`, graphite surfaces `#1A1C23`, white `#FFFFFF`, secondary text `#A1A1AA`, and borders `#2A2D38`.
- Rounded 32px cards and controls. Orange actions use black text for readable contrast.
- The existing server artwork, gradients, icon tiles, and service panels are recolored without changing their shapes, coordinates, transforms, or behavior. Official provider marks retain their original colors.
- Inter is used for the hero display, Space Mono for technical labels, and Great Vibes as a limited footer signature. Outfit remains the reading face: using script for all body copy would impair the marketplace's readability and change its layout.
- Font metrics are matched to the existing label heights; Inter is sized to retain tablet grid widths, with the original display fallback on narrow phones. Existing font sizes, section spacing, card padding, grids, breakpoints, and container widths remain intact.
- The three new font files are locally hosted Latin/technical-symbol WOFF2 subsets, with their original OFL licenses. Their combined size was reduced from 769,164 bytes to 103,600 bytes. The original body fonts remain untouched.
- The favicon, share artwork, and browser theme color match the new palette; SEO text and structured data are unchanged.

## Preserved behavior

No sections, products, variation boxes, page routes, navigation flows, cart logic, or service text were replaced. No WebGL canvas, new animated background, timed loop, or replacement composition was introduced. The reference's audio-interface headings and statistics were not copied into the marketplace.

All 43 global transform, transition, animation, perspective, and scrolling declarations match their original values. The vendored animation JavaScript and CSS remain byte-identical to the original runtime. The existing hero entrance, hover responses, pinned scrolling chapters, reduced-motion support, and navigation cleanup remain active.

## Validation

The existing visual baseline was retained. Browser assertions compare original geometry and grid measurements independently of the intentionally changed colors, fonts, and radii. New assertions verify the requested black/orange styling and 32px cards. The suite also covers all marketplace routes, console/network errors, scrolling/remounting, reduced motion, mobile search, selected configurations, persistent cart state, comparison, and quote download.

Review screenshots are generated in the ignored `shots/temporal/` directory. Publication uses the existing private Sites project and retains its audience.

Final results: TypeScript and the production build pass without warnings; 12 unit/integrity tests and 10 production browser tests pass. Geometry matches the unchanged original baseline at all five tested widths (1440, 1024, 820, 768, and 390). The font compression was rechecked against the same baseline. The provided design file remains byte-identical to its source.
