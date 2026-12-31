# divar-next

Production-oriented Next.js migration of the Vanilla JS Divar-inspired frontend.

- Existing frontend (read-only source of truth): `../divar-vanilla-js`
- Existing backend (read-only source of truth): `../divar-api`
- This application: `./` (`~/projects/divar/divar-next`)

## Stack

- Next.js 16.5.3 (App Router, Turbopack)
- React 19.3.1 + TypeScript 6.0.3 (strict)
- Tailwind CSS 4.3.5 + feature CSS layers
- TanStack Query 5 for server state and mutations
- Zustand 5 for auth session, selected cities and UI modal state
- React Hook Form 7 + Zod 4 for forms and validation
- Leaflet 1.9.4 with OpenStreetMap tiles (direct integration, no React wrapper)
- Lucide React icons, local IRANSansX font files
- ESLint 9.39.5 with `eslint-config-next` 16.5.3 flat config
- pnpm 12.23.0

No Bootstrap, jQuery, SweetAlert, Swiper, Choices.js, CKEditor or CDN runtime dependencies are used.

## Requirements

- Node.js 24+ (tested on 24.20.0)
- pnpm 12+ (`corepack enable` or the existing pnpm installation)
- A running `divar-api` instance (default `http://127.0.0.1:4180`)

## Setup

```bash
cd ~/projects/divar/divar-next
cp .env.example .env
pnpm install
```

Environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `API_URL` | Server-side API origin used by Next.js rewrites (`/backend/*`) and Server Components | `http://127.0.0.1:4180` |
| `NEXT_PUBLIC_API_URL` | Optional direct browser API base; leave empty to use the same-origin `/backend` proxy | empty |
| `NEXT_PUBLIC_SITE_URL` | Absolute base URL for metadata | `http://localhost:3000` |

Using the `/backend` proxy is the recommended local setup because browser requests stay same-origin and do not depend on backend CORS configuration. If `NEXT_PUBLIC_API_URL` is set, the backend's `CORS_ORIGINS` must include the frontend origin.

## Run

```bash
# development
pnpm dev

# production
pnpm build
pnpm start
```

Open `http://localhost:3000`.

Local login uses the backend's `OTP_MODE=local`; after requesting a code, enter `1111` (the login modal reads `testMode` and `resendAfter` from the API).

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm check
pnpm build
pnpm audit --prod
pnpm peers check
```

## Project structure

```text
src/
  app/                 App Router routes, layouts, metadata, error/not-found pages
  components/
    layout/            Site header, footer, search, socials, trust badges, shell
    map/               Leaflet map integration (view + picker modes)
    providers/         Query/dialog/auth/city hydration providers
    ui/                Modal, alert/confirm dialog, switch, pagination, states
  config/              Site constants, navigation, limits, empty-state illustrations
  features/
    account/           Account shell, posts, post preview/edit, bookmarks, notes, recent, verify
    admin/             Admin shell and dashboard/users/posts/articles/categories/socials
    auth/              Auth API, store, schemas, login modal, user menu
    catalog/           Category API, category tree helpers, header category menu
    cities/            Selected-city store and city modal
    contact/           Contact form (mailto hand-off; no backend endpoint exists)
    home/              Home city search and popular cities
    locations/         Location API/hooks
    post-creation/     Category chooser, register form, picture picker, post schemas
    posts/             Listings explorer, sidebar, cards, detail, gallery, note editor, API
    socials/           Social links API/hooks
    support/           Support home, category, article and search views
    ui/                Global modal UI store
  lib/
    api/               Browser API client and server-only fetch helper
    query/             TanStack Query client provider
    utils/             Formatting, media URL, className helpers
  styles/              Base, layout, listings, post, account, support, admin, pages CSS
  types/               Shared API TypeScript contracts
docs/                  Discovery, architecture, plan, coverage, audit and verification records
public/                Local images, support hero background, fonts consumed by next/font
```

## API integration

- Browser requests use `src/lib/api/client.ts` with the standard envelope `{ status, success, data }` and error body `{ status, success: false, message }`.
- Server Components use `src/lib/api/server.ts` only for metadata and streamed initial listing/article data.
- `next.config.ts` rewrites `/backend/:path*` to `API_URL/:path*`, including media and signed draft previews.
- Auth token is kept in `localStorage` under the original `token` key and sent as `Authorization: Bearer <token>`.
- Selected cities are persisted under the original `cities` key; recent listing IDs under `recentSeen`.
- No endpoint is invented. Where the backend has no endpoint (contact form), the UI validates input and hands off to the user's mail client via `mailto:`.

## Documentation

- [`docs/DISCOVERY.md`](docs/DISCOVERY.md) — reverse-engineered frontend/backend inventory
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — architecture, boundaries and decisions
- [`docs/MIGRATION_PLAN.md`](docs/MIGRATION_PLAN.md) — phase plan and completion record
- [`docs/ROUTE_FEATURE_COVERAGE.md`](docs/ROUTE_FEATURE_COVERAGE.md) — route/feature checklist and intentional fixes
- [`docs/DEPENDENCY_AUDIT.md`](docs/DEPENDENCY_AUDIT.md) — dependency decisions and audit output
- [`docs/VERIFICATION.md`](docs/VERIFICATION.md) — executed checks, gaps and remaining risks
