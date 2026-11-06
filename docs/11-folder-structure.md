# 11 — Folder Structure

**Rule:** if you have to ask where something goes, the answer is here. Every top-level page folder is numbered from 1: nav or sidebar order, then pages outside the nav. Folders inside a numbered folder are not numbered (`3.streaming/library`, `5.voting/shared`). Where a section has auth, it is always `1.auth` (only the Studio does; the public site has no login).

```
the_artistry360_2024/
├── docs/                         ← every .md doc: README, 01–13, PRD, SRS, System-Architecture, design
├── public/                       ← favicons, manifest, _redirects (Netlify SPA fallback)
├── index.html
├── vite.config.js                ← @ alias, /api dev proxy → :5000
├── tsconfig.json  eslint.config.js  .env.example  package.json
└── src/
    ├── main.jsx  App.jsx  AppProviders.jsx  index.css (tokens + .btn/.input)  vite-env.d.ts
    ├── routes/
    │   ├── SiteRoutes.jsx  StudioRoutes.jsx
    │   ├── SiteLayout.jsx        ← navbar + QueryErrorBoundary(Suspense(Outlet)) + footer
    │   └── SitePages.jsx         ← lazy barrel for site pages
    ├── store/                    ← all data access; see 03-data-layer.md and 14-state-management.md
    │   ├── context/AuthContext.jsx     ← admin + voter realms
    │   └── tanstackStore/
    │       ├── queryClient.ts  persist.ts  notices.ts
    │       ├── queries/        ← keys.ts, site/, admin/ (the UI's only door to data)
    │       ├── realtime/       ← useLiveInvalidation.ts
    │       └── services/       ← api/ (transport), types.ts, store/ (mock tables), <area>/<thing>Api.ts
    ├── data/                     ← fixtures; only services import these
    ├── utils/                    ← cn, format, formatCurrency, csv, voting, streaming
    ├── assets/images/  assets/videos/
    ├── components/
    │   ├── layout/               ← navbar/ (index, NavLinks, MobileMenu, Logo, navbarMenu), footer/,
    │   │                           ScrollToTop, NotFound, QueryErrorBoundary
    │   └── ui/                   ← Button, Field, Modal, ConfirmDialog, Carousel, TypingText,
    │                               PageLoader, Icon, BrandIcons, NetworkStatus
    ├── pages/
    │   ├── 1.home/  2.about/  3.classes/  4.profiles/  5.gallery/  6.voting/  7.contact/
    │   ├── 8.legal/              ← voting-terms, user-agreement
    │   └── 9.tickets/            ← tickets list, one ticket + buy panel, QR tickets (in the navbar; numbered after 8.legal because 8.legal was already outside the nav)
    └── StudioDashboard/          ← directly in src/, never inside pages/
        ├── StudioLayout.jsx  StudioPages.jsx (lazy barrel)
        ├── components/           ← auth/ (AuthCard, RequireAuth), header/, sidebar/, PageHeader, Panel, StudioTable, UploadProgress, UploadDock
        ├── lib/                  ← constants (STUDIO_NAV groups), useClickOutside, media, uploads/
        └── pages/
            ├── 1.auth/           ← studio-login (admin door, /studio/login), schemas
            ├── 2.overview/
            ├── 3.streaming/      ← group: library/ catalog/ subscriptions/ ads/ stream-site/ transactions/ shared/
            ├── 4.website/        ← group: talent/ bookings/ news/ gallery/ live-classes/
            ├── 5.voting/         ← group: overview/ campaigns/ requests/ revenue/ transactions/ shared/
            └── 6.settings/
```

## Inside a page folder

```
pages/6.voting/
├── voting.jsx                  ← page file, lowercase, default export
├── campaign-detail.jsx         ← extra routed pages of the same section, kebab-case
└── sections/
    ├── VotingHero.jsx          ← PascalCase components
    ├── campaignDetail/         ← camelCase feature groups
    └── organizer/organizerSchema.js
```

## Where does it go?

| You are adding… | Put it in |
|---|---|
| A page in the main nav | `pages/<next n>.<name>/` + `navbarMenu.js` + `SitePages.jsx` + `SiteRoutes.jsx` |
| A page outside the nav | the next number after the nav (`pages/8.legal/…`) |
| A Studio module | `StudioDashboard/pages/<n>.<name>/`, or inside a group folder (`3.streaming/<n>.<name>/`); see `08-studio-dashboard.md` |
| A component two pages use | `components/ui/` (generic) or `components/<area>/` |
| A Studio-only component | `StudioDashboard/components/` |
| Data access | `store/tanstackStore/services/<area>/<thing>Api.ts` (+ fixture in `data/`), then a query factory in `store/tanstackStore/queries/site` or `admin`; see `03-data-layer.md` |
| A pure helper | `utils/` |
| A doc | `docs/NN-kebab.md`, next free number, and list it in `docs/README.md` |

## Housekeeping notes

- `assets/videos/BgVideo.mp4` and `SonyCam.mp4`, and several images in `assets/images/`, are not referenced by any code. Keep them until the client confirms, then delete or use them (the hero still streams a Pexels video).
- `.agents/skills/` holds the ui-ux-pro-max design skill used for UI work.
