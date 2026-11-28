# Existing formatting warnings — 2026-11-29

`npm run check:format` reports three pre-existing formatting warnings in files left unchanged by the ordering implementation:

- `components/home.tsx`
- `tests/browser/homepage-rendering.spec.ts`
- `tests/browser/support.spec.ts`

The homepage was explicitly preserved. These warnings do not indicate build, TypeScript, runtime, unit-test or browser-test failures. Targeted Prettier validation passes for the new order APIs, server modules, checkout/receipt UI, operational scripts and ordering tests. No standalone lint configuration is installed.
