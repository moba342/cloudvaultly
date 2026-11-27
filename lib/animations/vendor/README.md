# Vendored animation runtime

These three `.mjs` files are byte-for-byte copies of the existing public animation
runtime, renamed for source-module resolution. Their adjacent `.d.mts` files
describe the actual exports. Do not replace these with ambient URL declarations.

- `helpers.mjs`: `public/assets/moments/lib.js`
- `pinned-chapters.mjs`: `public/assets/moments/pinned-chapters/moment.js`
- `motion.mjs`: `public/assets/motion/motion.js`

Import the runtime only inside client effects. The typed adapter in
`../pinned-chapters.ts` handles React-safe cleanup. The original public files are
retained for compatibility; the application no longer loads executable modules
from public URLs. Animation styles in `styles/animations/` are likewise unchanged
copies, imported through the Next.js root layout in their original cascade order.
