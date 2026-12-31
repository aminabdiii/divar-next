# Phase 1 — Discovery

## 1. Source locations and source of truth

- The requested `~/projects/divar-api` did not exist. The actual repositories are:
  - Existing frontend: `~/projects/divar/divar-vanilla-js` (Vanilla JS/HTML/CSS).
  - Existing backend: `~/projects/divar/divar-api` (NestJS 12 + Fastify 5 + Prisma 8 + PostgreSQL 18).
- Both existing repositories were inspected read-only. `divar-api` was clean. `divar-vanilla-js` had uncommitted changes, which were treated as the latest source of truth:
  - Login modal uses `testMode` and `resendAfter` from `POST /v1/auth/send`; in test mode it displays the `1111` notice.
  - Create-post form has a `showPhone` checkbox; edit preview prefills and submits it.
  - Contact-info button on a listing opens the login modal for guests and handles a missing seller phone.
  - Page initialization errors show an alert instead of leaving the loader visible.
- The new application lives in `~/projects/divar/divar-next/` so that both source repositories remain untouched.

## 2. Existing pages and routes

| Vanilla route | Purpose | Auth | Main API calls |
| --- | --- | --- | --- |
| `/index.html` | Landing page: city search, popular cities, trust badges, socials | Public | `GET /v1/location`, `GET /v1/social` |
| `/pages/posts.html` | Listing search/browse, categories, filters, city modal | Public | `GET /v1/post`, `GET /v1/category`, `GET /v1/category/sub`, `GET /v1/location`, `GET /v1/social`, `GET /v1/auth/me` |
| `/pages/post.html?id=...` | Listing detail: gallery, specs, description, map, note, bookmark, share, feedback | Optional (bookmark/note/phone need login) | `GET /v1/post/:id`, `POST/DELETE /v1/bookmark/:id`, `POST /v1/note`, `PUT /v1/note/:id` |
| `/pages/new.html` | Category chooser for creating a listing | Login required (redirects to posts otherwise) | `GET /v1/category`, `GET /v1/category/sub` |
| `/pages/new/registerPost.html?subCategoryId=...` | Create-listing form with map, images, dynamic fields | Login required | `GET /v1/category/sub`, `GET /v1/location`, `POST /v1/post/:categoryId` |
| `/pages/about.html` | About page | Public | `GET /v1/social` |
| `/pages/download.html` | App download page | Public | `GET /v1/social` |
| `/pages/contact-us.html` | Contact form (static in original; no endpoint) | Public | `GET /v1/social` |
| `/pages/support.html` | Support center: hero search, popular articles, create-post guides | Public | `GET /v1/support/category-articles`, `GET /v1/social` |
| `/pages/support/articles.html?id=...` | Support category article list | Public | `GET /v1/support/category-articles` |
| `/pages/support/article.html?id=...` | Support article body + related articles | Public | `GET /v1/support/articles/:id`, `GET /v1/support/categories/:id/articles` |
| `/pages/support/search.html?key=...` | Support article search results | Public | `GET /v1/support/articles/search?s=` |
| `/pages/userPanel/verify.html` | National-code identity verification | Login required | `GET /v1/auth/me`, `POST /v1/user/identity` |
| `/pages/userPanel/posts.html` | My listings with status | Login required | `GET /v1/user/posts` |
| `/pages/userPanel/posts/preview.html?id=...` | Listing preview, edit and delete | Login required | `GET /v1/user/posts`, `PUT /v1/post/:id`, `DELETE /v1/post/:id` |
| `/pages/userPanel/bookmarks.html?page=` | Bookmarked listings, page size 4 | Login required | `GET /v1/user/bookmarks?page&limit`, `DELETE /v1/bookmark/:id` |
| `/pages/userPanel/notes.html` | Notes on listings | Login required | `GET /v1/user/notes`, `DELETE /v1/note/:id` |
| `/pages/userPanel/recent-seen.html` | Recently viewed listings from `localStorage.recentSeen` | Login required | `GET /v1/post/:id` per ID |
| `/pages/adminPanel/dashboard.html` | Admin dashboard | Admin (UI check was commented out; backend enforces) | Original was static mock markup |
| `/pages/adminPanel/users.html` | Admin users table | Admin | Original was static mock markup |
| `/pages/adminPanel/posts.html` | Admin posts table | Admin | Original was static mock markup |
| `/pages/adminPanel/articles.html` | Admin articles table/create | Admin | Original markup referenced a missing script; CKEditor was loaded from CDN |
| `/pages/adminPanel/categories.html` | Admin post/article categories | Admin | Original markup referenced a missing script |
| `/pages/adminPanel/socials.html` | Admin social links | Admin | Original markup referenced a missing script |

The backend exposes real admin CRUD endpoints for all these pages, so the migration implements them against the actual API rather than copying static placeholder rows. See `ROUTE_FEATURE_COVERAGE.md` for the mapping.

## 3. Shared shell and components

- **Home shell**: centered 600px wrapper, logo, five text links, lead/description copy, city search, popular-city grid, trust badges, social links.
- **Application header** (posts, post, about, download, new, register, user panel):
  - Logo → listing page.
  - City selector button showing the selected city (or “N شهر”).
  - “دسته‌ها” dropdown: root categories on the right; hovered/focused root reveals a three-column panel of subcategories and leaf links.
  - Search input with “بیشترین جستجوهای دیوار” suggestions (`bmw`, `گوشی`, `مودم`, `لباس`, `لپ تاپ`) and a clear icon.
  - “دیوار من” dropdown. Signed-in: account link (`ADMIN` → admin dashboard, otherwise user panel), verify, bookmarks, notes, logout. Guest: login, bookmarks, notes, recent seen (all opened login modal in the original).
  - Support link and “ثبت آگهی” button. Guest click opens login modal; signed-in click goes to `/pages/new.html`.
  - Support pages use a reduced header (logo, “دیوار من”, “پشتیبانی”). The new/register pages omit the create button.
- **City modal**: 490px modal; province list → cities; search across all cities; selected-city chips with remove; “حذف همه”; “تمامی شهرهای استان”; validation “حداقل یک شهر را انتخاب کنید.”; accept writes `localStorage.cities` and adds `cities=id|id` to the URL. Default is Tehran (`id: 301`).
- **Login modal**: two steps. Phone (Iranian mobile `09xxxxxxxxx`), then four-digit OTP. Resend countdown from API `resendAfter` (original default 30); resend button appears at zero. Test mode shows the `1111` notice. Success stores token under `localStorage.token` and shows a success dialog leading to the user panel. “تغییر شماره موبایل” existed but had no handler.
- **Footer**: logo, three text links, dynamic social icons.
- **Alerts**: SweetAlert used for confirmations/success/errors and the contact-phone reveal.
- **Loading**: global full-page spinner hidden after page initialization; page initialization errors prepend an alert to `<main>`.

## 4. Feature inventory and business rules

### Authentication and account
- `POST /v1/auth/send` returns `{ expiresIn, resendAfter, testMode }`.
- `POST /v1/auth/verify` returns `{ token, user }`; status is 201 for a newly created user and 200 for an existing one. Frontend accepted both.
- `GET /v1/auth/me` returns `{ user }`; token is a 7-day opaque bearer token.
- Role values returned by the API are uppercase (`ADMIN`, `USER`); backend authorization is enforced independently.
- Logout: confirm dialog → remove token → success dialog → home.
- Identity verification: nationality select (not sent to API), 10-digit national code, inline error “کد ملی وارد شده اشتباه است”. Verified state replaces the form.

### Listings browse
- Fetch `/v1/post?city=ids|ids&limit=20` plus optional `categoryId` and quoted `search`.
- City list comes from `localStorage.cities`, default Tehran.
- Cards show title, first dynamic field, price in toman, relative time, chat icon, first image or `noPicture.png`.
- Sidebar categories:
  - No selection → roots.
  - Root selected → “همه آگهی ها”, root title and its subcategories.
  - Subcategory selected → “همه آگهی ها”, subcategory title and its subcategories.
  - Leaf selected → parent section and its children, with the selected leaf highlighted.
- Filters in original were client-side over the first 20 results:
  - Price min/max selects (fixed options from 10 thousand to 200 million toman).
  - Exchange switch.
  - “فقط عکس دار” switch.
  - Category `filters` selectboxes (rendered as accordions).
  - Original bug: `applyFilter` overwrote previous filtered results instead of combining predicates. The migration uses backend filter parameters (`price=min|max`, `exchange`, `filters` JSON) and applies the photo-only predicate on top.
- Relative time rules: `< 60s` → “لحظاتی پیش”, `< 60m` → “N دقیقه پیش”, `< 24h` → “N ساعت گذشته”, otherwise “N روز گذشته” (original returned `undefined` at exactly 24h; fixed).
- No pagination UI in original; backend supports `page`/`limit`. Migration adds pagination with the same 20-per-page default.

### Listing detail
- Optional-auth `GET /v1/post/:id` returns detail, breadcrumbs, creator (phone only when allowed), `bookmarked`, `note`.
- Info rows: price + dynamic fields (`true` → “دارد”, `false` → “ندارد”).
- Gallery: Swiper main (400px) + thumbnail strip; migration uses a native React gallery with keyboard-accessible controls.
- Map: Leaflet + OpenStreetMap at `{x: lat, y: lng}`; original used Leaflet from a CDN.
- Note: guest focus opens login; signed-in blur creates (`POST /v1/note`) or updates (`PUT /v1/note/:id`); trash clears; notice explains privacy.
- Bookmark: `POST`/`DELETE /v1/bookmark/:id`; original toggled the icon even when unauthenticated (API rejected silently); migration opens login for guests and reverts on error.
- Contact button: latest source shows login modal for guests without phone; signed-in sees phone or “فروشنده شماره تماس خود را به اشتراک نگذاشته است.”
- Share uses `navigator.share`; migration adds clipboard fallback.
- Feedback thumbs are local-only UI state (no endpoint).
- Recently seen IDs are appended to `localStorage.recentSeen`.

### Create listing
- Auth guard redirects guests to listing page.
- Category chooser: search over `/v1/category/sub`; hierarchical browse; guide toggle shows category descriptions.
- Register form:
  - City and neighborhood selects (neighborhood depends on city; original used Choices.js from CDN).
  - Map picker with fixed center marker; privacy toggle only changes the marker icon.
  - Image uploader: JPG/PNG only, max 1 MB each; original copy said max 20 but the backend accepts `MAX_PICTURES = 8`; migration enforces 8.
  - Dynamic `productFields`: selectboxes (required) and checkboxes (default false).
  - Price (non-negative integer), exchange, show-phone, title (≤160), description (≤8000). Backend additionally rejects `" ' < > & \` and newlines in titles and `<`/`>` in descriptions.
  - Submit `multipart/form-data` to `POST /v1/post/:categoryId`; backend returns HTTP 200 (original checked 201 and therefore never redirected).
  - Backend requires a leaf category and a neighborhood that belongs to the city.

### User panel
- My listings: thumbnail, title, price, relative time/location, status (`pending` orange, `published` green, `rejected` red), link to public detail when published else preview; management button.
- Preview/edit: preview shows title, location, dynamic fields, description, map; edit updates title, description, map, show-phone and (in backend) pictures/dynamic fields; delete removes the listing.
- Original edit bugs fixed in migration: category heading showed the listing title; map ignored saved coordinates; dynamic fields were never rendered; image trash and uploader were unwired; update success was checked against status 200 only.
- Bookmarks: page size 4, pagination, share, remove with confirmation.
- Notes: note content/date/location, delete with confirmation.
- Recent: local IDs, sequential fetch; migration uses parallel `Promise.allSettled`, skipping deleted/inaccessible items.

### Support center
- Hero search: suggestions from article titles; submit to search page with `key`.
- Popular articles (`shortName=popular_articles`): two-column cards with title, 3-line clamp, “ادامه مقاله”.
- Create-post guides (`shortName=create_post`): cards per article linking to category page with category icon.
- Category page: breadcrumb, icon, title, article rows with 3-line body clamp.
- Article page: breadcrumb, title, body, related articles from first category.
- Search page: result rows; empty list when no match.
- Original code crashed if either special category was missing; migration renders empty states.
- Original injected article body with `innerHTML`; backend validation rejects `<`/`>`, so migration renders plain text with preserved line breaks and avoids XSS.

### Admin panel
- Original pages were static mock tables/boxes with hard-coded numbers; three scripts were missing from the repository. Links in the original sidebar mostly pointed to non-existent `/adminPanel/...` paths.
- Backend admin contract:
  - `GET /v1/dashboard` → `{ users, articles, posts, byStatus }`.
  - `GET /v1/users`, `PUT /v1/users/:id`, `DELETE /v1/users/:id`, `POST /v1/users/ban/:id`.
  - `GET /v1/post/all`, `PUT /v1/post/:id`, `PUT /v1/post/:id/status`, `DELETE /v1/post/:id`.
  - `GET /v1/support/articles` (published list), `POST/PUT/DELETE /v1/support/articles`.
  - Category CRUD under `/v1/category` and `/v1/category/sub`; support category CRUD under `/v1/support/categories`.
  - Social CRUD under `/v1/social`.
- Migration implements all of these. Admin cannot change or ban their own account (backend rule), and all admin routes are guarded in UI plus backend.
- Backend does not expose unpublished articles in a list and post list responses do not include creator phone; the UI lists published articles and resolves creator phone via detail queries for the current page.

## 5. API envelope and error contract

- Success: `{ status, success: true, data: ... }`.
- Error: `{ status, success: false, message }`.
- Media: `{ _id, filename, path }`; `path` is `media/:id` or a signed `media/:id?preview=expires.signature` for non-published listings.
- Key error statuses: 400 validation, 401 auth, 403 admin/ownership, 404 not found, 409 conflicts (category in use, duplicate), 413 upload limits, 429 rate limit, 503 OTP/identity/media unavailable.

## 6. CSS architecture in the original

- `share.css` is a global stylesheet for reset, header, login/city modals, overlays, footer and loader. Root font-size is 62.5% so `1rem = 10px`.
- Page styles are separate files per page/panel and rely on Bootstrap 5 grid/utilities/accordion/dropdown/pills plus Bootstrap Icons and Swiper from CDN.
- Primary brand color `#a62626`, body text `rgba(0,0,0,0.56)`, borders `rgba(0,0,0,0.2)`, IRANSansX font files.
- Original layouts were desktop-first and not responsive (fixed widths, Bootstrap columns without mobile collapse rules). The migration keeps the desktop visual language and adds responsive breakpoints for mobile/tablet.

## 7. Assets

- IRANSansX font weights (regular, medium, demi-bold, bold, extra-bold) and all local images were copied from `divar-vanilla-js/public` into the new app's `public/`/`src/assets/fonts`.
- The support hero background image was fetched once from its original CDN URL and stored locally at `public/images/support/header-bg.png` to remove a runtime third-party dependency.
- Empty-state illustrations were extracted from the original user-panel HTML into `src/config/empty-images.ts`.
