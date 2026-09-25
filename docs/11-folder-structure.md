# 11 — Folder Structure

**Rule:** if you have to ask where something goes, the answer is here. Numbers are nav or sidebar order and start at 1. Unnumbered folders are pages outside the main nav.

```
the_artistry360_2024/
├── docs/                         ← every .md doc: README, 01–13, PRD, SRS, System-Architecture, design
├── public/                       ← favicons, manifest, _redirects (Netlify SPA fallback)
├── index.html
├── vite.config.js                ← @ alias, /api dev proxy → :5000
├── jsconfig.json  eslint.config.js  .env.example  package.json
└── src/
    ├── main.jsx  App.jsx  AppProviders.jsx  index.css (tokens + .btn/.input)
    ├── routes/
    │   ├── SiteRoutes.jsx  AuthRoutes.jsx  StudioRoutes.jsx
    │   ├── SiteLayout.jsx        ← navbar + Suspense(Outlet) + footer
    │   └── SitePages.jsx         ← lazy barrel for site and auth pages
    ├── api/                      ← transport: config, client, tokens, error, mock, routes, index
    ├── services/                 ← auth, content, talent, voting, streaming, contact, studio, store
    ├── data/                     ← fixtures; only services import these
    ├── context/AuthContext.jsx   ← member + staff realms
    ├── hooks/useSiteData.js
    ├── utils/                    ← cn, format, formatCurrency, csv, voting, streaming
    ├── assets/images/  assets/videos/
    ├── components/
    │   ├── layout/               ← navbar/ (index, NavLinks, MobileMenu, Logo, navbarMenu), footer/,
    │   │                           ScrollToTop, NotFound
    │   ├── auth/                 ← AuthCard, RequireAuth
    │   └── ui/                   ← Button, Field, Modal, ConfirmDialog, Carousel, TypingText,
    │                               PageLoader, Icon, BrandIcons
    ├── pages/
    │   ├── 1.home/  2.about/  3.classes/  4.profiles/  5.gallery/  6.voting/  7.contact/
    │   ├── auth/                 ← login, signup, forgot-password, studio-login, schemas
    │   └── legal/                ← voting-terms, user-agreement
    └── StudioDashboard/          ← directly in src/, never inside pages/
        ├── StudioLayout.jsx  StudioPages.jsx (lazy barrel)
        ├── components/           ← header/, sidebar/, PageHeader, Panel, StudioTable, UploadProgress, UploadDock
        ├── lib/                  ← constants (STUDIO_NAV groups), useCollection, useDocument, useClickOutside, media, uploads/
        └── pages/
            ├── 1.overview/
            ├── 2.streaming/      ← group: 1.library/ 2.live-classes/ 3.catalog/ 4.subscriptions/
            │                       5.ads/ 6.stream-site/  + shared/
            ├── 3.website/        ← group: 1.talent/ 2.news/ 3.gallery/
            ├── 4.voting/
            └── 5.settings/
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
| A page outside the nav | an unnumbered folder (`pages/legal/…`) |
| A Studio module | `StudioDashboard/pages/<n>.<name>/`, or inside a group folder (`2.streaming/<n>.<name>/`); see `08-studio-dashboard.md` |
| A component two pages use | `components/ui/` (generic) or `components/<area>/` |
| A Studio-only component | `StudioDashboard/components/` |
| Data access | `services/<area>/<thing>Api.js` (+ fixture in `data/`) |
| A pure helper | `utils/` |
| A doc | `docs/NN-kebab.md`, next free number, and list it in `docs/README.md` |

## Housekeeping notes

- `assets/videos/BgVideo.mp4` and `SonyCam.mp4`, and several images in `assets/images/`, are not referenced by any code. Keep them until the client confirms, then delete or use them (the hero still streams a Pexels video).
- `.agents/skills/` holds the ui-ux-pro-max design skill used for UI work.
