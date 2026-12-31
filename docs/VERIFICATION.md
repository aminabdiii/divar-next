# Verification record

Date: 2026-12-31
Environment: Node.js 24.20.0, pnpm 12.23.0, Next.js 16.5.3

## 1. Static checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict check | `./node_modules/.bin/tsc --noEmit` (same as `pnpm typecheck`) | Passed, exit 0, no diagnostics |
| ESLint flat config | `./node_modules/.bin/eslint .` (same as `pnpm lint`) | Passed, exit 0, no errors/warnings |
| Production build | `NEXT_TELEMETRY_DISABLED=1 ./node_modules/.bin/next build` | Passed; compiled in ~2s, TypeScript check passed, 22 pages generated |
| Peer dependency check | `pnpm peers check` | `No peer dependency issues found` |
| Production audit | `pnpm audit --prod` | `No known vulnerabilities found` |
| Full audit | `pnpm audit` | `No known vulnerabilities found` |

Build route summary:

```text
○ /                             ○ /about                  ○ /account/bookmarks
○ /account/notes                ○ /account/posts          ƒ /account/posts/[id]
○ /account/recent               ○ /account/verify         ○ /admin
○ /admin/articles               ○ /admin/categories       ○ /admin/posts
○ /admin/socials                ○ /admin/users            ○ /contact
○ /download                     ○ /icon.svg               ƒ /listings
ƒ /listings/[id]                ○ /new                    ƒ /new/[categoryId]
○ /support                      ƒ /support/articles/[id]  ƒ /support/categories/[id]
ƒ /support/search               ○ /_not-found
```

## 2. Browser and functional verification

### Environment limitation

The sandboxed shell used for this task does not expose the host's Docker daemon, PostgreSQL server or host Chrome. The existing backend's `.env` points to a local PostgreSQL instance that could not be started here, so **the application was not exercised against the real `divar-api` + PostgreSQL stack in this session**.

To validate the migrated UI, proxy rewrite, payload shapes and user flows, a temporary in-memory contract-compatible server was created under `.tmp/` with the same envelope, auth, listing, account, admin, support and media contracts as the backend. It ran on the default `127.0.0.1:4180` behind the real Next.js `/backend` rewrite. The production build was started with `next start` and driven by Playwright (`playwright-core` + Chromium headless shell) in a temporary `.tmp/` folder. All temporary test tooling was removed from the deliverable after verification.

### Passed scenarios (21/21)

1. Home page renders lead copy, three popular cities, trust badges and two social links.
2. Clicking a popular city stores the city and opens `/listings` with listing cards.
3. Sidebar root → subcategory → leaf navigation updates `categoryID`; exchange switch filters the result set.
4. City modal searches, switches Tehran → Isfahan, updates header label and `cities=501`, and listings refetch for Isfahan.
5. City modal reset to Tehran (`حذف همه` + province + city + accept).
6. Header category mega-menu navigates to a leaf category; header search submits and finds the matching listing.
7. Guest bookmark opens the login modal; phone → OTP `1111` test-mode notice → success dialog → `/account/verify`.
8. Identity verification shows the inline error for invalid code and switches to verified state for a valid 10-digit code.
9. Account posts list shows three listings with statuses; management opens preview; edit saves title/description/map/fields, success dialog appears and preview shows the new title.
10. Bookmarks page lists 4 cards, remove confirm/alert works and refetches; notes page shows note and deletes to empty state; recent page lists 3 items and removes one.
11. Logged-in listing detail: bookmark optimistic toggle, note autosave on blur (“ذخیره شد”), phone reveal dialog with seller phone, gallery next-image control.
12. Create listing: category chooser → form → neighborhood, dynamic brand select, warranty checkbox, price, title, description → submit → success dialog → created listing management page.
13. Logout flow and admin OTP login.
14. Admin dashboard renders live stats, latest users and latest posts with creator phones.
15. Admin users: role change USER → ADMIN → USER with confirmations and live refresh.
16. Admin posts: edit modal changes status published → rejected → published with confirmation.
17. Admin articles: create article, row appears, delete with confirm, row disappears.
18. Admin categories: create root (multipart), create child (JSON), delete child, delete root.
19. Admin socials: create with icon upload (multipart), row appears, delete.
20. Support home, article detail with related articles, support search, support category page; about/download/contact pages and contact validation.
21. Mobile 390×844: home layout, listings card layout, filters drawer open/close, mobile menu open/close.

Browser assertions recorded **zero uncaught page errors and zero application console errors**. Network failures for OpenStreetMap tiles were excluded because the test sandbox has no external network; maps still initialized with markers and controls.

Screenshots were generated and inspected for home (desktop/mobile), listings (desktop/mobile filters), post detail, register form, admin dashboard, support home and contact. Layout, RTL direction, typography and responsive drawer behavior matched the intended design.

### Issues found and resolved during verification

- Alert dialog default confirmation label was normalized to `تایید` so all dialogs/tests use one label.
- Test expectations corrected for preserved category filters on city change and for `recentSeen` being populated by browsing.

### Not covered by the temporary contract test

- Real PostgreSQL constraints, rate limiting, real OTP pepper/session expiry, identity webhook, Vercel Blob/S3/local media storage.
- Real backend validation error messages for every invalid payload (client-side schemas mirror known constraints).
- Interactive map dragging/coordinate picking assertions (Leaflet map initialized and rendered in the browser; coordinate state was not dragged in automation).
- Screen-reader audit with assistive technology; semantic/ARIA structure and keyboard focus handling were verified by implementation review and modal focus behavior in tests.

## 3. Real-backend verification to run on the host

The host already has the required system services. Run:

```bash
# Terminal 1 — real backend
cd ~/projects/divar/divar-api
docker compose up -d --wait postgres
npm run db:migrate
npm run build
npm run db:seed
npm start

# Terminal 2 — migrated frontend
cd ~/projects/divar/divar-next
cp .env.example .env
pnpm dev
```

Then open `http://localhost:3000` and verify:

1. Home page loads real provinces/cities, social links and trust badges.
2. Listings load from the seeded database; category/filter/search/city changes hit `/backend/v1/...` with real data.
3. Login with a local phone using OTP `1111`; admin promotion follows the backend README (`ADMIN_PHONE=... npm run admin:promote`).
4. Create a listing with 1–8 JPG/PNG images under 1 MiB; verify pending state, draft preview image URLs, edit and delete.
5. Verify bookmark, note, identity verification (expect 503 without identity webhook), and admin CRUD against real data.
6. Run backend tests unchanged: `cd ~/projects/divar/divar-api && npm test`.

Backend CORS is not required when `NEXT_PUBLIC_API_URL` is empty because the browser uses the same-origin `/backend` rewrite. If `NEXT_PUBLIC_API_URL` is set to the API origin, add `http://localhost:3000` (and the deployed origin) to backend `CORS_ORIGINS`.

## 4. Remaining risks

- Real backend end-to-end verification remains outstanding until the host command above is run.
- OpenStreetMap tiles and the OSM tile CDN are external runtime dependencies of map pages.
- The contact form opens the user's mail client; there is no server-side delivery because the backend has no contact endpoint.
- Admin article management lists published articles only, matching backend capabilities; unpublishing is intentionally not exposed.
- The original repositories were not modified; `divar-vanilla-js` still has its pre-existing uncommitted changes.
