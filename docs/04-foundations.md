# 04 — Foundations

## Providers (`src/AppProviders.jsx`)

`PersistQueryClientProvider` (the query client from `store/tanstackStore/queryClient.ts`, public queries persisted) → `MotionConfig reducedMotion="user"` → `AuthProvider`, all above `BrowserRouter`. Beside them: `LiveUpdates` (public realtime channel), `NetworkStatus` (offline banner and notices) and the Devtools.

Query defaults, keys and persistence are in `14-state-management.md`.

## Auth (`src/store/context/AuthContext.jsx`)

There are two **realms**, and a session in one never stands in for the other:

| Realm | Who | Door | Guard |
|---|---|---|---|
| `admin` | Studio users (admins, by MOU 3C role) | `/studio/login` | `<RequireAuth>` (Studio) sends to `/studio/login` |
| `member` | Voters | Google sign-in from the vote prompt (with the backend) | none; the public site has no login pages |

`useAuth()` returns `{ member, admin, loading, signIn(creds), signOut(realm) }`. `signIn` is the Studio door only. Both realms are restored on boot. When a token is cleared (a 401, or a logout elsewhere) the matching user drops at once, and that realm's cached queries are removed.

**Mock only:** `data/admins.js` holds a development account (`studio@theartistry360.com` / `demo123`). It is removed when `identity` is live. The MOU (3C) roles are Super Admin, Content Manager, Finance and Moderator; today every admin user is `super-admin` and nothing is role-gated yet.

## Query hooks (`src/store/tanstackStore/queries/`)

- `site/`: one hook per public resource (`useClasses`, `useEvents`, `useGallery`, `useProfiles`, `useProfile(id)`, `useCampaigns`, `usePastCampaigns`, `useCampaign(id)`, `useUpcomingClasses`) and the form mutations (`useSendMessage`, `useApplyAsOrganiser`). Sections that need the same data call the same hook and share the cache.
- `admin/`: `useCollection(resource)` and `useDocument(resource)`, plus a query factory per Studio table. See `03-data-layer.md`.

## Utils (`src/utils/`, pure, no React)

| File | Exports |
|---|---|
| `cn.js` | `cn(...classes)` |
| `formatCurrency.js` | `formatUGX(amount)`, whole shillings |
| `format.js` | `formatBytes`, `formatDuration(seconds)`, `formatDateTime(iso)` |
| `csv.js` | `downloadCsv(filename, headers, rows)`, quoting every cell |
| `voting.js` | `BADGE_CONFIG`, `CATEGORIES`, `daysLeft`, `getTimeLeft` |
| `streaming.js` | Title types, access tiers, publish and video statuses, upload limits, `labelOf` |
