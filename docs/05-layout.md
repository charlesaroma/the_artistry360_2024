# 05 — Layout

## Route files (`src/routes/`)

`App.jsx` holds one `<Routes>`, composed from three builders that each return `<Route>` fragments:

| File | Routes |
|---|---|
| `AuthRoutes.jsx` | `/login`, `/signup`, `/forgot-password` inside the site shell; `/studio/login` full screen |
| `StudioRoutes.jsx` | `/studio/*` behind `<RequireAuth staff>`; `/admin/*` redirects to `/studio` |
| `SiteRoutes.jsx` | Everything public, inside `SiteLayout` |

`*` renders `components/layout/NotFound`.

## Code splitting

- **Site and auth pages:** `React.lazy` in `routes/SitePages.jsx`. It is a barrel, so the route files only export their builders, which keeps fast refresh happy.
- **Studio:** the shell and every module are lazy in `StudioDashboard/StudioPages.jsx`. A site visitor never downloads Studio code.
- **Loading states:** `SiteLayout` and `StudioLayout` wrap their `<Outlet>` in `Suspense`, so the navbar or sidebar stays painted while a page chunk loads. `App` has a top-level `Suspense` for chunks outside a layout.
- **Result:** the entry bundle is about 99 KB gzipped (it was 202 KB as one bundle before the split), across roughly 100 chunks.

## Navbar (`components/layout/navbar/`)

| File | Role |
|---|---|
| `index.jsx` | The floating glass bar; mobile toggle (Escape closes, body scroll locks) |
| `navbarMenu.js` | `NAV_ITEMS` in page-number order (Home, About, Classes, Profiles, Gallery, Voting, Contact) and `NAV_CTA` |
| `NavLinks.jsx` | Desktop links and CTA |
| `MobileMenu.jsx` | Full-screen menu with a CSS-only stagger; `inert` when closed |
| `Logo.jsx` | Home link |

## Footer

`components/layout/footer/Footer.jsx`: legal links, "Run a Campaign" CTA, socials (TikTok, Instagram, YouTube via `BrandIcons`).

## Other

`ScrollToTop.jsx` resets the window on route change. The Studio resets its own scrolling pane instead.
