# Architecture

## 1. Rendering model

- **Server Components by default**: every `page.tsx` and `layout.tsx` is a Server Component that owns metadata and composes feature views.
- **Client Components where interactivity or browser state is required**: search, modals, forms, listings filters, account/admin panels, Leaflet maps, and data hooks.
- **Server-side data**: only two dynamic detail routes use `serverFetch` for metadata and streamed initial data:
  - `/listings/[id]` (public listing detail)
  - `/support/articles/[id]` (support article)
- **Client-side data**: all authenticated, user-specific, admin, filterable and mutation-heavy views use TanStack Query. This keeps auth tokens out of the server and avoids build-time dependency on the API.
- The production build does not require a running API; all static pages prerender and dynamic routes are rendered on demand.

## 2. Route structure

```text
src/app/
  layout.tsx                         Root HTML, RTL, local font, metadata, providers
  page.tsx                           /
  listings/page.tsx                  /listings
  listings/[id]/page.tsx             /listings/[id]
  new/page.tsx                       /new
  new/[categoryId]/page.tsx          /new/[categoryId]
  about/page.tsx                     /about
  download/page.tsx                  /download
  contact/page.tsx                   /contact
  support/page.tsx                   /support
  support/categories/[id]/page.tsx   /support/categories/[id]
  support/articles/[id]/page.tsx     /support/articles/[id]
  support/search/page.tsx            /support/search
  account/layout.tsx                 Auth-guarded account shell
  account/...                        verify, posts, posts/[id], bookmarks, notes, recent
  admin/layout.tsx                   Admin-guarded panel shell
  admin/...                          dashboard, users, posts, articles, categories, socials
  error.tsx, not-found.tsx, globals.css, icon.svg
```

## 3. Feature-oriented modules

Each feature owns its API functions, query keys, hooks, schemas, store (when needed) and components:

| Module | Responsibility |
| --- | --- |
| `features/auth` | OTP send/verify/me, token store, login modal, user menu, auth schemas |
| `features/cities` | Selected-city store with `localStorage.cities`, city modal |
| `features/locations` | `GET /v1/location` query |
| `features/catalog` | Category tree/flat queries, tree lookup helpers, header category menu |
| `features/posts` | Listing list/detail/CRUD/bookmark/note APIs, listings explorer/sidebar/card/detail/gallery/note editor |
| `features/post-creation` | Category chooser, register form, picture selection/uploader, post validation schemas |
| `features/account` | Account shell, my listings, preview/edit, bookmarks, notes, recent, identity verification |
| `features/support` | Support tree/article/search queries and pages |
| `features/admin` | Admin shell, all admin pages, CRUD APIs and schemas |
| `features/home` | Home city search and popular cities |
| `features/contact` | Contact form validation and mail-client hand-off |
| `features/socials` | Social links query |
| `features/ui` | Global login/city modal visibility store |

Import boundaries:

- Routes import from `@/features/*`, `@/components/*`, `@/lib/*`, `@/config/*`, `@/types/*`.
- Features may import shared components/lib/config/types; cross-feature imports are limited to genuine dependencies (e.g. admin reuses post/catalog/support query keys; post-creation reuses auth store and picture validation).
- `src/lib/api/server.ts` must never be imported by a Client Component.
- Feature-specific UI lives inside its feature; only truly reusable primitives live in `components/ui`.

## 4. Server state

- A single `QueryClient` is created per browser session in `QueryProvider`.
- Defaults: `staleTime: 30s`, `refetchOnWindowFocus: false`, one retry for network/5xx errors, no retry for 4xx, no mutation retry.
- Query keys are namespaced by domain and include auth token or relevant params:
  - `['auth','me',token]`
  - `['location']`, `['catalog','roots']`, `['catalog','children']`, `['socials']`
  - `['posts','list',query]`, `['posts','admin-list',query,token]`, `['posts','detail',id,token]`
  - `['user','posts'|'bookmarks'|'notes',page,limit,token]`
  - `['support', ...]`, `['admin', ...]`
- Listing detail key includes the token so login/logout refetches phone/bookmark/note state. Guest initial data from the Server Component seeds only the guest key.
- Mutations invalidate the affected domains; bookmark toggle uses optimistic update with rollback.
- Login/logout clears the query cache to prevent user data leaking across sessions.
- A global `divar:unauthorized` event is dispatched by the API client on 401 with a token; the auth hydrator clears the session and cache.

## 5. Client state (Zustand)

Only genuinely global client state uses Zustand:

- **Auth store**: `token`, `user`, `hydrated`. Hydration reads `localStorage.token` (also accepts the original JSON-quoted value), calls `/v1/auth/me`, and exposes `setSession`, `setUser`, `clearSession`.
- **City store**: selected cities persisted as `localStorage.cities` in the original array shape; defaults to Tehran `{ id: 301, name: 'تهران' }`.
- **UI store**: login modal and city modal visibility.

Everything else (filters, pagination, tabs, form fields, gallery index, mobile menus) is local component state.

## 6. API boundary

```text
Browser Component -> TanStack Query hook -> apiFetch (client.ts)
                                          -> /backend/v1/... (Next rewrite) -> API_URL/v1/...
Server Component  -> serverFetch (server.ts) -> API_URL/v1/...
```

- `apiFetch` builds query strings, attaches bearer tokens, sends JSON or `FormData`, unwraps the `{ data }` envelope, maps common HTTP statuses to Persian messages, and throws `ApiError(status, message)`.
- `buildApiUrl`/`API_BASE` are the single source for browser API URLs. `mediaUrl(path)` resolves `media/:id` and signed preview queries through the same base.
- Rewrites avoid CORS configuration for local use and keep signed media URLs same-origin. `NEXT_PUBLIC_API_URL` can bypass the proxy for deployments where the API is exposed directly.

## 7. Forms and validation

- React Hook Form owns form state and error focus; Zod schemas are the single validation definition.
- Client schemas mirror backend constraints where they are visible in the contract:
  - phone normalization (`+98`, `0098`, `98`, Persian digits) and OTP `^\d{4}$`
  - title ≤160, description ≤8000, price non-negative safe integer
  - forbidden title characters `" ' < > & \` and newlines; `<`/`>` forbidden in descriptions
  - category slug `^[a-zA-Z0-9_-]{1,80}$`, reserved slugs blocked, JSON field/filter definitions validated
  - image type JPG/PNG and size ≤1 MiB, max 8 pictures (backend `MAX_PICTURES = 8`)
- Backend remains authoritative; API errors are shown in dialogs/inline messages.

## 8. Styling and design system

- Tailwind CSS v4 is configured through `@tailwindcss/postcss`; `globals.css` imports the design system from `src/styles/redesign/`.
- Tokens live in `src/styles/redesign/base.css` as CSS variables and are mapped into Tailwind `@theme` (brick-red brand scale, warm neutral/paper surfaces, semantic colors, radii, warm shadows, transitions and layout sizes).
- `redesign/base.css`: reset, typography, shared editorial helpers, buttons, forms, listing media placeholders, skeletons, states, modal/dialog/switch/pagination primitives.
- `redesign/layout.css`: header, search dropdown, category mega-menu, user dropdown, mobile menu, footer, login/city modals. The mobile menu is portaled to `body` so it is not constrained by the header's containing block or stacking context.
- `redesign/home.css`: editorial home page hero, city discovery, live listing showcase, categories, steps and trust band.
- `redesign/listings.css`, `post.css`, `account.css`, `support.css`, `admin.css`, `pages.css`: feature/page visual layers with responsive breakpoints and consistent states.
- Shared UI building blocks include `PostPicture` (on-brand listing placeholder), `PageHeader`, `Modal`, `Pagination` and loading/empty/error states.
- IRANSansX is loaded with `next/font/local` (woff2 weights 400–800), self-hosted and preloaded; no external font/CSS CDN.
- Icons come from `lucide-react`; original bitmap/SVG assets are served locally from `public/images`.

## 9. Accessibility

- RTL document (`lang="fa" dir="rtl"`), skip link, semantic header/nav/main/footer/section/article headings.
- Accessible modal primitive: `role="dialog"`, `aria-modal`, focus trap, initial focus, Escape to close, focus restoration, body scroll lock.
- Dropdowns expose `aria-expanded`/`aria-haspopup`; click-outside and Escape close them.
- Native form labels, `aria-invalid`, `aria-describedby` error associations, `role="alert"` messages.
- Switches use checkbox semantics with `role="switch"` and accessible labels.
- Gallery controls, pagination, tabs, filters and city checkbox rows use buttons with explicit labels/state.
- Visible `:focus-visible` outlines; reduced-motion media query disables animations.
- Leaflet maps carry `role="application"` and descriptive `aria-label`; map data is supplementary to textual location.

## 10. Security and privacy

- No `dangerouslySetInnerHTML`; support article bodies and user content render as text.
- Auth token stays in `localStorage` (matching the existing SPA contract) and is never embedded in server-rendered HTML.
- Backend enforces auth, ownership and admin access; UI guards are UX-only.
- External social links use `rel="noopener noreferrer"` and only HTTPS URLs are accepted by the admin form/backend.
- Admin cannot change/ban their own account in UI and backend.
- `robots: noindex` on account/admin metadata.

## 11. Key decisions and trade-offs

- **No Swiper**: a small React gallery replaces a CDN carousel for main image + thumbnails and keyboard controls.
- **No react-leaflet**: Leaflet is imported dynamically inside a single client component, avoiding wrapper version coupling and SSR issues.
- **No SweetAlert**: an accessible in-app alert/confirm provider replaces it; confirm returns a Promise and alert supports a post-close callback.
- **No CKEditor/Choices.js/Bootstrap/Swiper**: these CDN dependencies were removed. Native selects and textareas are used. The backend rejects HTML in article bodies, so a plain text editor is the correct contract.
- **Admin pages implemented against real endpoints**: original admin pages were static mock tables with missing scripts; the migration uses the real admin API and handles backend limitations explicitly (published-article listing, creator phone hydration via detail requests).
- **Contact form**: no backend endpoint exists; the validated form prepares a `mailto:` draft instead of faking a submission.
- **`/backend` rewrite**: keeps browser calls same-origin; `API_URL` is server-side configuration.
