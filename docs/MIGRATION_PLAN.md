# Migration plan and completion record

## Phase 1 — Discovery

- [x] Located the real repositories under `~/projects/divar/` (`divar-api`, `divar-vanilla-js`).
- [x] Read every HTML page, shared JS module, page script, CSS layer, backend controller/service/DTO and Prisma contract relevant to the frontend.
- [x] Recorded the uncommitted working-tree changes as latest source of truth.
- [x] Documented routes, components, interactions, forms, filters, auth, API calls, states, CSS and business rules in `DISCOVERY.md`.

## Phase 2 — Planning

- [x] Chose the Next.js App Router + Server Components-first architecture.
- [x] Mapped every legacy route to a new route and listed feature coverage in `ROUTE_FEATURE_COVERAGE.md`.
- [x] Selected dependencies based on need, compatibility and audit status (see `DEPENDENCY_AUDIT.md`).
- [x] Identified backend gaps and handling: contact form has no endpoint; admin articles list only exposes published items; admin post lists lack creator phone; category filters/picture edit require specific payloads.

## Phase 3 — Foundation

- [x] Created `~/projects/divar/divar-next/` and initialized the Next.js 16 application.
- [x] Configured strict TypeScript 6.0.3, ESLint 9 flat config, Tailwind CSS 4 PostCSS plugin, pnpm.
- [x] Added `next.config.ts` with same-origin `/backend` rewrite to `API_URL`.
- [x] Copied local images and IRANSansX woff2 weights; configured `next/font/local`.
- [x] Built API client/server helpers, query provider, Zustand stores, modal/dialog/switch/pagination/state primitives, Leaflet map component, global styles.

## Phase 4 — Implementation

- [x] Shared header variants (full/account/plain/support/minimal), category mega-menu, search suggestions, user menu, mobile menu, footer, socials, trust badges.
- [x] Login modal with OTP, test-mode notice, resend countdown, validation, errors and success flow.
- [x] City modal with provinces, cities, search, multi-select chips, select-all province, accept/cancel and URL update.
- [x] Home page city search/popular cities.
- [x] Listings page with category tree navigation, server-side filters, photo-only filter, pagination, mobile filter drawer, empty/error/loading states.
- [x] Listing detail with gallery, info, breadcrumbs, map, note editor, bookmark, phone reveal, share fallback, feedback and recently-seen tracking.
- [x] Category chooser and create-listing form with dynamic fields, map picker, picture validation/upload, privacy/phone options and success flow.
- [x] Account shell/sidebar and verify, my listings, preview/edit/delete, bookmarks, notes, recent-seen pages.
- [x] Support home, category, article and search pages with suggestions and related articles.
- [x] About, download and contact pages.
- [x] Admin shell and dashboard, users, posts, articles, categories (post + support) and socials pages against real admin endpoints.
- [x] Responsive layouts for mobile/tablet, focus states, semantic labels and reduced motion.

## Phase 5 — Verification

- [x] `tsc --noEmit` passes.
- [x] `eslint .` passes with no errors/warnings.
- [x] `next build` succeeds; 22 pages generated (static + dynamic routes).
- [x] `pnpm peers check` reports no peer dependency issues.
- [x] `pnpm audit --prod` and `pnpm audit` report no known vulnerabilities.
- [ ] Real backend integration tests: blocked in this sandbox because Docker daemon/PostgreSQL binaries are not available and the existing backend requires PostgreSQL. See `VERIFICATION.md`.
- [x] Browser/UI flow verification using a temporary contract-compatible test server (outside deliverable) — see `VERIFICATION.md` for the exact scope and limitations.
- [x] Responsive checks at desktop and mobile widths.

## Phase 6 — Final review

- [x] Compared routes/features with `DISCOVERY.md`; coverage recorded in `ROUTE_FEATURE_COVERAGE.md`.
- [x] Documented intentional fixes and backend limitations.
- [x] Removed temporary test tooling from the deliverable.
- [x] Final review of diff/scope: only `divar-next/` was created; `divar-api/` and `divar-vanilla-js/` remain untouched.
