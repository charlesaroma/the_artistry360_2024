# The Artistry360 — Build Breakdown & Status Tracker

The web home of The Artistry360 at **theartistry360.com**: the public site, the voting platform, and the **Studio Dashboard** (admin) at `/studio`. Vite + React 19 + Tailwind v4 + React Router 7 + TanStack Query + Lucide, with a TypeScript store layer. Everything still runs on mock data in `src/data/`, reached **only** through `src/store/tanstackStore/services/`.

The streaming site (stream.theartistry360.com) and the Flutter app are separate repos. This repo holds the Studio module that manages their content.

Scope, fees and dates come from the MOU **A360-RTH-MOU-2026-01** (18 September 2026). Where a doc cites "MOU 3D", that is clause 3, component D.

## Golden Rules

1. **Backend-ready.** UI never imports `src/data/`, a service or the transport. Always component → query hook → service → api, all under `src/store/` (`03-data-layer.md`, `14-state-management.md`). ESLint enforces it (`eslint.config.js`).
2. **Numbering starts at 1, and every top-level page folder is numbered** (folders inside a numbered folder are not: `3.streaming/library`). Nav or sidebar order first, then pages outside the nav (`8.legal`). Where a section has auth it is always `1.auth`, and only the Studio does: the public site has no login (voters sign in with Google inside voting). Docs are `NN-kebab.md`. Anything the Studio owns, its admin login included, lives under `StudioDashboard/`.
3. **Split rule.** Files stay under ~250 lines. A page's private parts go in its `sections/`; anything shared goes in `src/components/`.
4. **Comment style.** `{/* Section Name */}` above blocks, title case, no decoration. A file-top `/* Name */` line. Explain *why*, not what.
5. **Palette.** Tokens from `src/index.css` only (`brand`, `surface-*`, `text-*`, `border-*`, semantic colours). No hex in components. For glows, use `color-mix(in_oklab,var(--color-brand)_30%,transparent)`.
6. **Accessibility.** Lucide icons, no emoji icons. Touch targets ≥ 44px. Visible focus. `prefers-reduced-motion` respected (CSS and `MotionConfig`). Every form field is labelled and its error is announced.
7. **Code splitting.** Every page and Studio module is `React.lazy`. Heavy dialogs (the upload wizard, the title editor) load on open.
8. **One branch.** Commit straight to `master`; Netlify deploys from it.

## Build Order (Phases)

| # | Phase | Doc | Status |
|---|-------|-----|--------|
| 0 | Config & dependencies | `02-dependencies.md` | done |
| 1 | Foundations (api, services, hooks, utils, auth) | `03-data-layer.md` + `04-foundations.md` | done |
| 2 | Layout (navbar, footer, route shells) | `05-layout.md` | done |
| 3 | UI kit | `06-ui-kit.md` | done |
| 4 | Public site | `07-site.md` | done (content pending from client) |
| 5 | Studio Dashboard (grouped nav, analytics Overview) | `08-studio-dashboard.md` | done (mock data) |
| 6 | Streaming group: library, live, catalog, subscriptions, ads, stream site | `09-streaming.md` | done (mock) |
| 7 | Voting platform | `10-voting.md` | UI done; backend pending |
| 8 | Backend integration | `12-backend-integration.md` | pending |
| 8a | State layer: `src/store/`, TanStack query factories, TypeScript, realtime | `14-state-management.md` | done (realtime waits on the backend socket) |
| 9 | QA & polish | `13-qa-polish.md` | in-progress |
| 10 | API server (one Node server for every client) | `17-api-server.md` | design |
| 10a | SEO: titles, share cards, structured data, sitemap | `18-seo.md` | done (edge reads the seed until the API) |
| 11 | Flutter app (Android, iOS; reader app) | `16-mobile-app.md` (app repo docs) | A1 in progress |

**Not done, and blocking launch.** All auth is mock and client-side: `data/admins.js` holds a development password, and nothing checks a caller on a server. Payments, OTP and uploads are simulated. These are backend work; see `12-backend-integration.md`.

## Status Legend

- `pending`: not started
- `in-progress`: being worked on
- `done`: complete and verified (lint, build and a browser run)

## Docs

| Doc | What it covers |
|---|---|
| `01-code-conventions.md` | Naming, splitting, comments, styling, forms |
| `02-dependencies.md` | Every package and why it is here |
| `03-data-layer.md` | `api/`, `services/`, mocks, the collection store |
| `04-foundations.md` | Auth realms, hooks, utils, providers |
| `05-layout.md` | Navbar, footer, route files, lazy loading |
| `06-ui-kit.md` | Shared components |
| `07-site.md` | Public pages and their data |
| `08-studio-dashboard.md` | Studio shell, modules, adding a module |
| `09-streaming.md` | Studio Streaming: uploads, library, live classes |
| `10-voting.md` | Voting rules and the decisions already locked with the client |
| `11-folder-structure.md` | Where everything lives |
| `12-backend-integration.md` | Moving a service from mock to HTTP; API contract |
| `13-qa-polish.md` | Checklist, known gaps |
| `14-state-management.md` | TanStack Query plan: `src/store/`, keys and realms, caching, mutations, Studio → stream realtime, TS |
| `15-legal.md` | Legal pages; the Privacy Policy shared with the stream site; pre-launch legal checklist |
| `16-mobile-app.md` | Pointer: the Flutter app and its docs live in `Flutter Apps/the-artistry360-streaming-app/` |
| `17-api-server.md` | The one Node server for every client: realms and sessions, payments, playback, realtime, push, build order |
| `18-seo.md` | Page titles, descriptions, share cards (edge function), structured data, sitemap and robots |
| `19-pricing-backend-handoff.md` | For Josh: pay-per-view premiere pricing, 24-hour rentals, billing periods, class photos, app store products: what the API must do, with a test checklist |
| `20-ticketing-backend-handoff.md` | For Josh: tickets (post, sell on the website, sales list, door check-in): what the API must do, with a test checklist |
| `21-registration-fee-backend-handoff.md` | For Josh: a registration fee per campaign that unlocks each contestant's audition video (YouTube) once paid: what the API must do, with a test checklist |
| `PRD.md`, `SRS.md`, `System-Architecture.md` | Product, requirements, architecture |
| `artistry360-design.md` | Tokens and visual rules and the logo |
| `brand/README.md` | The Orbit A logo: variations, colours, clear space, animation (`BrandLogo`), web icons. Files are in `public/brand/` |
| `client-docs/` | Client documents: Inception Report, SRS, System Architecture (PDF + Word) |

## Verifier

After every phase:

```bash
npm run typecheck # 0 errors (the store layer is TypeScript)
npm run lint      # 0 errors (one known TanStack Table compiler warning)
npx vite build
```

For UI work, also click through the changed routes in `npm run dev`. The Studio demo login is `studio@theartistry360.com` / `demo123` (mock only).
