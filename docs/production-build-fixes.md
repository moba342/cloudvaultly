# Production build repair report

## Result

The repository passes TypeScript, production build, production serving, stylesheet/import checks, and browser runtime validation. No design, palette, typography, product configuration, page content, metadata, or structured-data changes were made. Changes are local and ready for deployment; this repair did not publish a hosted version.

## Root causes and fixes

1. **Public URLs used as module identifiers.** The reported `/assets/moments/pinned-chapters/moment.js` and `/assets/moments/lib.js` files exist under `public/`. Public URLs are not TypeScript source-module paths. The current checkout had already bypassed resolution with `String(...)` imports, `webpackIgnore`, untyped ambient declarations, and silent catches. Its baseline TypeScript/build commands passed, so the earlier TS2307 errors were not falsely reported as reproduced. Those bypasses are now removed. Literal client-effect imports resolve real source modules and accurate adjacent `.d.mts` declarations; Turbopack bundles the executable JavaScript.
2. **Animation lifecycle ownership.** The original loader caches mounts and moves DOM nodes. A typed, per-element adapter now mounts after hydration, restores the original React-owned paragraph nodes and figures on cleanup, removes mount state, and supports repeated navigation without stale instances. Original vendor animation logic is copied byte for byte, including scrolling, resize handling, hover behavior, and reduced-motion support. Actual initialization failures are reported rather than swallowed.
3. **Stylesheet integration.** The current checkout did not reproduce the earlier CSS optimization warning. Global animation CSS now goes through root-layout imports in the original global → motion → pinned-chapters order. Tailwind remains the first import in `globals.css`; no late CSS `@import` was added. The unused `design-tokens.css` was an HTML snippet rather than a stylesheet and has been converted to valid `:root` CSS with its token values preserved.
4. **Missing production start command.** `npm run start` originally failed with `Missing script: start`. The existing static-export configuration is preserved. The new start script runs `serve out --no-clipboard`; it serves the exact production export rather than incorrectly invoking `next start`. See the [Next.js static export documentation](https://nextjs.org/docs/app/guides/static-exports).
5. **Tooling warnings.** The package explicitly declares ESM, eliminating typeless-module reparsing warnings. Playwright's inherited `NO_COLOR`/`FORCE_COLOR` conflict is normalized before worker creation. No general warning suppression, build-error suppression, `@ts-ignore`, or unsafe URL-import workaround is used.

## Modified files

- `components/home.tsx`, `components/shell.tsx`: typed source imports and visible error reporting inside client effects.
- `app/layout.tsx`: framework-managed stylesheet imports; metadata exports and page structure retained.
- `lib/animations/pinned-chapters.ts`: scoped animation mount/cleanup adapter.
- `lib/animations/vendor/{helpers,motion,pinned-chapters}.mjs`: unchanged source copies of existing runtime code, with accurate adjacent declarations and provenance README.
- `lib/assets.d.ts`: removed obsolete untyped public-URL module declarations.
- `styles/animations/{motion,pinned-chapters}.css`: byte-identical copies of existing styles.
- `design-tokens.css`: valid CSS instead of HTML wrapping; original token values retained.
- `package.json`, `package-lock.json`: production server, test dependencies, ESM declaration, and validation commands.
- `playwright.config.ts`, `tests/browser/`, `tests/fixtures/visual-baseline.json`, `tests/build-integrity.test.mjs`: production, import, stylesheet, lifecycle, and visual preservation regression checks.
- `.gitignore`, `.prettierignore`: ignore generated browser artifacts and preserve unchanged vendored source/style formatting.
- `README.md`, `AGENTS.md`: updated source organization and production/test commands.

Original public animation assets remain available for compatibility. `app/globals.css`, catalog data, product/provider routes, product variation markup, commerce behavior, SEO metadata, and structured data were not changed.

## Actual validation

| Command/check                                     | Result                                                                                                                                                                                          |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install serve`                               | Passed; no vulnerabilities reported.                                                                                                                                                            |
| `npm install --save-dev @playwright/test postcss` | Passed; no vulnerabilities reported.                                                                                                                                                            |
| `npm ls --depth=0`                                | Passed; no missing or invalid dependencies.                                                                                                                                                     |
| `npx tsc --noEmit`                                | Passed; zero TypeScript errors.                                                                                                                                                                 |
| `npm run build`                                   | Passed using Next.js 16.4.6 / Turbopack; no build or CSS import warnings; static export generated.                                                                                              |
| `npm test`                                        | 12/12 passed, including all repository stylesheet parsing/import order, byte-identical vendor code/CSS, exported application asset paths, and structured data.                                  |
| `npm run check:format`                            | Passed. No ESLint command is configured.                                                                                                                                                        |
| `npm run test:browser`                            | 10/10 passed using installed headless Chrome against the production server. No captured console warnings/errors, hydration exceptions, failed network requests, or HTTP asset errors.           |
| `npm run start`                                   | Passed on `http://localhost:3000`; temporary server stopped after smoke tests.                                                                                                                  |
| Direct HTTP smoke checks                          | Homepage, catalog, product, provider, cart, checkout, robots, and sitemap returned 200; 11 generated Next.js assets returned 200 with appropriate CSS content type; unknown route returned 404. |
| `git diff --check`                                | Passed.                                                                                                                                                                                         |

The browser suite checks all 22 marketplace routes; exact original layout measurements, colors, typography, radii, and grid values at 1440, 1024, 820, 768, and 390 pixels; scrolling through all three chapters and three client-navigation/remount cycles; reduced motion; mobile navigation/search; selected variations; comparison; cart quantities and reload persistence; an actual quote-file download; and readable server-rendered content with JavaScript disabled.

The visual baseline was captured from the unchanged production export before replacing its animation integration. A test selector was corrected to distinguish the header logo from the footer logo; that was a test issue, not a website design change.

Existing payments, live order tracking, and support-channel integrations remain unconnected as documented in the original README. This repair verifies deployment readiness of the existing frontend, not completion of those unchanged business integrations. Historical design-skill layout findings are separate from compiler/runtime warnings and were not addressed through an unauthorized redesign.
