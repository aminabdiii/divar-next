# Dependency audit

Audit date: 2026-12-31
Package manager: pnpm 12.23.0
Node.js: 24.20.0

## Selected versions

| Package | Version | Why |
| --- | --- | --- |
| `next` | 16.5.3 | Latest stable App Router release at implementation time |
| `react` / `react-dom` | 19.3.1 | Required peer of Next 16.5.3 |
| `typescript` | 6.0.3 | `eslint-config-next@16.5.3` declares peer `typescript >=4.8.4 <6.1.0`; TypeScript 7.1.2 is outside that range, so 6.0.3 is the newest compatible stable release |
| `tailwindcss` / `@tailwindcss/postcss` | 4.3.5 | Tailwind CSS v4 with official PostCSS plugin |
| `eslint` | 9.39.5 | Latest 9.x; ESLint 10 caused unmet peers in `eslint-plugin-import`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react` used by `eslint-config-next@16.5.3` |
| `eslint-config-next` | 16.5.3 | Matches Next.js version |
| `@tanstack/react-query` | 5.109.0 | Server-state caching, invalidation, optimistic mutations |
| `zustand` | 5.1.1 | Minimal global state for auth session, cities and modal UI |
| `react-hook-form` | 7.94.0 | Form state and validation integration |
| `zod` | 4.6.7 | Runtime schemas matching backend validation rules |
| `@hookform/resolvers` | 7.1.2 | Zod resolver for React Hook Form |
| `leaflet` | 1.9.4 | Maps, matching original tile/marker behavior without a React wrapper |
| `lucide-react` | 1.98.0 | Maintained tree-shakeable icon set replacing Bootstrap Icons CDN |
| `clsx` / `tailwind-merge` | 2.1.1 / 3.7.3 | Safe conditional class composition |
| `@types/*` | `@types/node` 26.6.12, `@types/react` 19.3.4, `@types/react-dom` 19.3.0, `@types/leaflet` 1.9.23 | TypeScript types |

## Deliberately excluded dependencies

- `bootstrap`, `bootstrap-icons`: replaced by Tailwind/CSS layers and Lucide icons.
- `swiper` / `react-leaflet`: not needed; native React gallery and direct Leaflet integration reduce dependency and version-coupling risk.
- `sweetalert`: replaced by an accessible in-app alert/confirm provider.
- `choices.js`, `ckeditor`: original CDN widgets; backend rejects HTML article bodies and native selects cover the needs.
- `axios`: native `fetch` is sufficient for the small API client.
- `@tanstack/react-query-devtools`: development-only convenience, not shipped.
- Test framework: no frontend test framework existed; verification used direct TypeScript/ESLint/build/audit plus a temporary browser script with `playwright-core` kept outside the project dependencies and removed after verification.

## Resolution and peer checks

- No `--force`, `--legacy-peer-deps` or manual overrides were used.
- `pnpm peers check` initially reported unmet ESLint peers for ESLint 10; downgrading to `eslint@9.39.5` resolved all peer issues.
- `pnpm peers check` final result: **No peer dependency issues found**.

## Vulnerability audit

Commands run with registry access:

```text
pnpm audit --prod   -> No known vulnerabilities found
pnpm audit          -> No known vulnerabilities found
```

Final production dependency audit result: **0 known vulnerabilities**.

## Lockfile and supply chain

- `pnpm-lock.yaml` is committed with exact resolved versions.
- pnpm 12 supply-chain policy verification passed (`Lockfile passes supply-chain policies (443/443 entries)`).
- pnpm requested two `minimumReleaseAgeExclude` entries in `pnpm-workspace.yaml` for newly published versions (`@hookform/resolvers@7.1.2`, `lucide-react@1.98.0`); these are pnpm's own release-age policy records, not dependency overrides.
