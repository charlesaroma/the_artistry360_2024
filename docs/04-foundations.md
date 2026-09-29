# 04 — Foundations

## Providers (`src/AppProviders.jsx`)

`QueryClientProvider` → `MotionConfig reducedMotion="user"` → `AuthProvider`, all above `BrowserRouter`.

React Query defaults: `staleTime` 60 s, no refetch on window focus, one retry.

## Auth (`src/context/AuthContext.jsx`)

There are two **realms**, and a session in one never stands in for the other:

| Realm | Who | Door | Guard |
|---|---|---|---|
| `staff` | Studio users (staff and admins) | `/studio/login` | `<RequireAuth>` (Studio) sends to `/studio/login` |
| `member` | Voters | Google sign-in from the vote prompt (with the backend) | none; the public site has no login pages |

`useAuth()` returns `{ member, staff, loading, signIn(creds), signOut(realm) }`. `signIn` is the Studio door only. Both realms are restored on boot. When a token is cleared (a 401, or a logout elsewhere) the matching user drops at once.

**Mock only:** `data/staff.js` holds a development account (`studio@theartistry360.com` / `demo123`). It is removed when `identity` is live. The MOU (3C) roles are Super Admin, Content Manager, Finance and Moderator; today every staff user is `super-admin` and nothing is role-gated yet.

## Hooks (`src/hooks/`)

- `useSiteData.js`: one React Query hook per public resource (`useClasses`, `useEvents`, `useGallery`, `useProfiles`, `useProfile(id)`, `useCampaigns`, `usePastCampaigns`, `useCampaign(id)`). Sections that need the same data call the same hook and share the cache.

## Utils (`src/utils/`, pure, no React)

| File | Exports |
|---|---|
| `cn.js` | `cn(...classes)` |
| `formatCurrency.js` | `formatUGX(amount)`, whole shillings |
| `format.js` | `formatBytes`, `formatDuration(seconds)`, `formatDateTime(iso)` |
| `csv.js` | `downloadCsv(filename, headers, rows)`, quoting every cell |
| `voting.js` | `BADGE_CONFIG`, `CATEGORIES`, `daysLeft`, `getTimeLeft` |
| `streaming.js` | Title types, access tiers, publish and video statuses, upload limits, `labelOf` |
