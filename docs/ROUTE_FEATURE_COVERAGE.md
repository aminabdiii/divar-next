# Route and feature coverage checklist

## 1. Route mapping

| Legacy Vanilla route | New Next.js route | Status | Notes |
| --- | --- | --- | --- |
| `/index.html` | `/` | Complete | City search, popular cities, trust badges, socials |
| `/pages/posts.html` | `/listings` | Complete | `categoryID` and `value` params preserved; `cities` modal param added; pagination added |
| `/pages/post.html?id=...` | `/listings/[id]` | Complete | Metadata + streamed initial public post; client refetch when auth changes |
| `/pages/new.html` | `/new` | Complete | Auth guard; category search over leaf categories; hierarchical browse; guide toggle |
| `/pages/new/registerPost.html?subCategoryId=...` | `/new/[categoryId]` | Complete | Dynamic fields, map picker, images (max 8), share-phone, validation, error handling |
| `/pages/about.html` | `/about` | Complete | Map now initialized (original `about.js` was missing) |
| `/pages/download.html` | `/download` | Complete | Store badges preserved as non-dead visual badges |
| `/pages/contact-us.html` | `/contact` | Complete | Validated form hands off to user's mail client; backend has no contact endpoint |
| `/pages/support.html` | `/support` | Complete | Suggestions, popular articles, create-post guides, empty/error states |
| `/pages/support/articles.html?id=...` | `/support/categories/[id]` | Complete | Breadcrumb, category header, article rows |
| `/pages/support/article.html?id=...` | `/support/articles/[id]` | Complete | Metadata, plain-text body, related articles, category breadcrumb |
| `/pages/support/search.html?key=...` | `/support/search?key=...` | Complete | `key` param preserved |
| `/pages/userPanel/verify.html` | `/account/verify` | Complete | National code validation; verified state without fabricated date |
| `/pages/userPanel/posts.html` | `/account/posts` | Complete | Status badges, pagination, empty state |
| `/pages/userPanel/posts/preview.html?id=...` | `/account/posts/[id]` | Complete | Preview/edit/delete; images replacement; dynamic fields; map from saved coordinates |
| `/pages/userPanel/bookmarks.html?page=` | `/account/bookmarks` | Complete | Page size 4, share, remove confirm, empty state |
| `/pages/userPanel/notes.html` | `/account/notes` | Complete | Delete confirm, empty state, pagination |
| `/pages/userPanel/recent-seen.html` | `/account/recent` | Complete | `localStorage.recentSeen`, share, remove confirm |
| `/pages/adminPanel/dashboard.html` | `/admin` | Complete (real API) | Replaces static mock numbers/tables with live dashboard/users/posts data |
| `/pages/adminPanel/users.html` | `/admin/users` | Complete (real API) | Role change, ban, pagination, self-action protection |
| `/pages/adminPanel/posts.html` | `/admin/posts` | Complete (real API) | Status filter, edit modal, status change, delete, creator hydration |
| `/pages/adminPanel/articles.html` | `/admin/articles` | Complete (real API) | Create/edit/delete published articles; plain-text body (backend rejects HTML) |
| `/pages/adminPanel/categories.html` | `/admin/categories` | Complete (real API) | Post category root/child CRUD + JSON fields/filters + icon; support category CRUD |
| `/pages/adminPanel/socials.html` | `/admin/socials` | Complete (real API) | Create/edit/delete socials with icon upload |

## 2. Shared functionality

| Feature | Status | Implementation |
| --- | --- | --- |
| RTL Persian layout + IRANSansX font | Complete | `lang="fa" dir="rtl"`, `next/font/local` woff2 |
| Header city button + count label | Complete | `SiteHeader` + city store |
| Category mega-menu (roots + 3-column submenu) | Complete | `CategoryMenu` |
| Header search suggestions + clear | Complete | `HeaderSearch`; preserves listing params |
| User dropdown (guest/auth/admin) | Complete | `UserMenu`; admin link for `ADMIN` |
| Create-post button auth gate | Complete | Opens login modal for guests |
| Login OTP modal | Complete | Test-mode notice, `resendAfter`, resend, change number, errors |
| City modal | Complete | Search, province/city navigation, select-all, chips, empty validation |
| Logout confirmation + success dialog | Complete | Header and account/admin shells |
| Alert/confirm dialogs | Complete | Accessible in-app replacement for SweetAlert |
| Loading skeletons/spinners | Complete | Shared `Skeleton`, `PageLoader`, feature skeletons |
| Empty/error/retry states | Complete | Shared `EmptyState`, `ErrorState`; query retry |
| Toast/status feedback for note saving | Complete | Inline “در حال ذخیره…” / “ذخیره شد” / error |
| Responsive mobile header/drawer | Complete | Menu panel, search, categories, filters drawer |
| Skip link, focus rings, focus-trapped modals | Complete | Base CSS + `Modal` |
| SEO metadata + dynamic listing/article metadata | Complete | Root/page metadata, `generateMetadata` |
| Noindex on account/admin | Complete | Layout metadata |

## 3. Intentional corrections over the Vanilla source

1. **Combined filters** — original `applyFilter` replaced earlier filtered results; new implementation uses backend filter params together with the photo-only predicate.
2. **Price-only minimum/maximum** — backend expects `min|max` with an empty side; handled correctly.
3. **Listing create success** — backend returns HTTP 200; original checked 201 and never navigated. New client accepts 2xx and opens the created listing management page.
4. **Create/edit listing leaf validation** — search only offers leaf categories; register route rejects non-leaf/invalid categories with a clear message.
5. **Picture limit** — UI now matches backend `MAX_PICTURES = 8` (original copy claimed 20).
6. **Edit preview correctness** — category heading shows the category (not listing title); map starts at saved coordinates; dynamic fields render and are editable; image deletion/replacement works through the update contract.
7. **Auth-gated bookmark/phone/note** — guests open the login modal instead of firing unauthenticated mutations.
8. **Relative time at exactly 24h** — no longer returns `undefined`.
9. **Support missing special categories** — empty states instead of crashes.
10. **Support article rendering** — plain text instead of `innerHTML`; matches backend input validation and prevents XSS.
11. **Admin pages** — implemented against real endpoints instead of hard-coded mock tables and missing scripts; fixed broken `/adminPanel/...` links.
12. **Verified badge** — listing badge is shown only when `creator.verified` is true.
13. **Identity verified state** — removed fabricated “فروردین ۱۴۰۲” date from the original.
14. **Login “change number”** — original link had no handler; now returns to the phone step.
15. **Share fallback** — clipboard copy + dialog when `navigator.share` is unavailable.
16. **Contact form** — validated and prepares a mail draft; no backend endpoint was invented.

## 4. Backend limitations reflected in UI

- No contact-form endpoint; mail-client hand-off is used.
- No admin endpoint listing unpublished articles; admin article list shows published articles and supports create/edit/delete. Unpublishing is intentionally not exposed to avoid orphaned drafts.
- Admin post list responses omit creator data; the current page resolves creator phone via detail queries and shows “—‎” if unavailable.
- Admin dashboard user table shows role instead of a per-user listing count because the users endpoint does not provide that count.
- `PUT /v1/post/:id` has no explicit “remove all pictures” flag; editing can remove/replace pictures while keeping at least one, or replace all with new uploads.
- Admin categories expose backend JSON field/filter definitions through validated JSON editors rather than a visual builder.

## 5. Deliberately not migrated

- CDN scripts/styles: Bootstrap, Bootstrap Icons, Swiper, Choices.js, CKEditor, Leaflet CDN, SweetAlert CDN, remote support hero background.
- Static mock admin rows/numbers from the original markup.
- Dead `href="#"` links where a real internal route exists; footer/sidebar links now point to real pages. Unbacked external links in about/download remain non-navigating visual elements.
