# Repository Guidelines

## Project Structure & Module Organization

Next.js App Router marketplace with TypeScript, Tailwind CSS, Framer Motion, and Phosphor Icons. Routes: `app/`; UI: `components/`; catalog/state: `lib/`; animations: `lib/animations/`; animation CSS: `styles/animations/`; static assets: `public/`; tests: `tests/`; design and verification notes: `docs/`.

## Build, Test, and Development Commands

Use Node.js 22 or newer and the committed npm lockfile.

- `npm ci`: install locked dependencies.
- `npm run dev`: start the local development server.
- `npm run build`: generate the static Next.js export in `out/`.
- `npm run typecheck`: check strict TypeScript types.
- `npm run start`: serve the production export.
- `npm run test:browser`: run Playwright production checks.
- `npm test`: run state and exported-route tests after building.

Set `NEXT_PUBLIC_SITE_URL` to the production origin when building canonical URLs and the sitemap. Never commit secrets or local environment files.

## Coding Style & Naming Conventions

Use two-space indentation, strict TypeScript, and descriptive names. Export components in PascalCase; use kebab-case URL slugs such as `aws-cloud-compute`. Prefer Server Components for routes and metadata; limit Client Components to interactive interfaces. Keep one catalog source and central design tokens in `app/globals.css`. Run `npm run format` to apply Prettier. No standalone lint configuration is installed.

## Iconography

Use `@phosphor-icons/react` for new and updated UI icons; migrate existing Lucide icons when editing their components. Prefer named imports, `weight="regular"`, and existing icon sizes. Server Components must import from `@phosphor-icons/react/ssr`. Avoid namespace imports. Preserve layouts, animations, accessible control labels, and official provider logos.

## Testing Guidelines

Run `tests/*.test.mjs` with Node and `tests/browser/*.spec.ts` with Playwright. Cover state transitions, invalid persisted data, variation identity, and quantity limits. Verify changed purchase flows, responsive layouts, focus, and reduced motion. No coverage threshold is configured.

## Commit & Pull Request Guidelines

There is no established project Git history yet. Use short imperative subjects, for example `Add provider filtering`. Pull requests should state the behavior changed, validation performed, unresolved integrations, and linked issues. Include desktop and mobile screenshots for visual changes.

## Commerce & Agent Instructions

Apply design-taste-frontend while respecting explicit owner direction. Use `DESIGN.md` as a visual reference; preserve existing layout and motion unless the owner explicitly requests changes. Preserve authentic provider marks and independent-marketplace disclosures. Never fabricate prices, inventory, partnerships, credit approvals, or successful payments. Downloaded requests are local drafts. Connect approved pricing, server-side order validation, payment webhooks, and real support channels before enabling transactions. Preserve `.openai/hosting.json` identity when publishing with Sites.
