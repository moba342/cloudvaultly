# Repository Guidelines

## Project Structure & Module Organization
This is a Next.js App Router marketplace using TypeScript, Tailwind CSS, Framer Motion, and Lucide. Routes live in `app/`; shared client interfaces live in `components/`. Keep catalog records in `lib/catalog.ts` and request state validation in `lib/request.mjs`. Local fonts, provider marks, and motion assets belong in `public/`. Design decisions and verification reports live in `docs/`; meaningful state tests live in `tests/`.

## Build, Test, and Development Commands
Use Node.js 22 or newer and the committed npm lockfile.

- `npm ci`: install locked dependencies.
- `npm run dev`: start the local development server.
- `npm run build`: generate the static Next.js export in `out/`.
- `npm run typecheck`: check strict TypeScript types.
- `npm test`: run state and exported-route tests after building.

Set `NEXT_PUBLIC_SITE_URL` to the production origin when building canonical URLs and the sitemap. Never commit secrets or local environment files.

## Coding Style & Naming Conventions
Use two-space indentation, strict TypeScript, and descriptive names. Export components in PascalCase; use kebab-case URL slugs such as `aws-cloud-compute`. Prefer Server Components for routes and metadata; limit Client Components to interactive interfaces. Keep one catalog source and central design tokens in `app/globals.css`. Run `npm run format` to apply Prettier. No standalone lint configuration is installed.

## Testing Guidelines
Run `tests/*.test.mjs` with the Node test runner. Test state transitions and untrusted persisted data, including invalid variations, quantity limits, and duplicate configurations. No coverage threshold is configured. Verify changed purchase flows manually and check responsive layouts, focus states, and reduced motion before shipping.

## Commit & Pull Request Guidelines
There is no established project Git history yet. Use short imperative subjects, for example `Add provider filtering`. Pull requests should state the behavior changed, validation performed, unresolved integrations, and linked issues. Include desktop and mobile screenshots for visual changes.

## Commerce & Agent Instructions
Apply design-taste-frontend while respecting explicit owner direction. Preserve authentic provider marks and independent-marketplace disclosures. Never fabricate prices, inventory, partnerships, credit approvals, or successful payments. Downloaded requests are local drafts. Connect approved pricing, server-side order validation, payment webhooks, and real support channels before enabling transactions. Preserve `.openai/hosting.json` identity when publishing with Sites.
