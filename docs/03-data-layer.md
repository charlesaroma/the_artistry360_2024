# 03 — Data Layer

**Rule:** the UI asks a query hook. The hook asks a service. The service decides whether the answer comes from a fixture or the API. Swapping one for the other changes the service file only. Why the cache works the way it does (keys, realms, persistence, realtime) is in `14-state-management.md`.

## Layers

```
component ──▶ query hook (queries/site, queries/staff) ──▶ service ──▶ api/mock.ts   (today)
                                                                  └─▶ api/client.ts (http, when a route is live)
```

Everything below the component lives in `src/store/`, and ESLint enforces the direction (`eslint.config.js`):

- UI (`pages/`, `components/`, `StudioDashboard/`) may import `store/tanstackStore/queries/**` and `store/context/**`. It may not import services, the transport or `src/data`.
- Queries import services, never screens.
- The transport imports nothing above it, and no React.

```
src/store/
├── context/AuthContext.jsx          ← who is signed in, per realm (staff, voter)
└── tanstackStore/
    ├── queryClient.ts               ← the QueryClient: defaults, notices, meta.invalidates
    ├── persist.ts                   ← persists ["site", …] queries to localStorage
    ├── notices.ts                   ← "couldn't refresh" messages for NetworkStatus
    ├── queries/
    │   ├── keys.ts                  ← realm roots: siteRoot, staffRoot, memberRoot, realmRoot
    │   ├── site/                    ← public: content, talent, voting, academy, forms, prefetch, index
    │   └── staff/                   ← Studio: collection (useCollection/useDocument), streaming,
    │                                   website, voting, overview, uploads, prefetch, index
    ├── realtime/useLiveInvalidation.ts
    └── services/
        ├── api/                     ← transport (TypeScript)
        ├── types.ts                 ← domain types (the contract)
        ├── store/collectionStore.ts ← mock tables and documents
        └── <area>/<thing>Api.ts     ← one folder per business area
```

## `services/api/` (transport; knows nothing about the domain)

| File | Role |
|---|---|
| `config.ts` | Base URL, version, timeout, `useMockApi`; `apiUrl(path, params)` |
| `client.ts` | `http.get/post/patch/put/del/list<T>`. Every call names a realm (`member` or `staff`) and sends that realm's bearer token. On a 401 it clears the token; the auth context signs that realm out and removes its cache |
| `tokens.ts` | One token slot per realm (sessionStorage while mocking) and `onTokenChange` |
| `error.ts` | `ApiError` with `status`, `code`, `fieldErrors`; `isServerError`. Mirrors the backend error body `{ error: { code, message, details } }` |
| `mock.ts` | `mockApi(resolver, ms, signal)` and `mockDelay`; throws the same `ApiError` and honours an `AbortSignal` |
| `routes.ts` | `API_NAMESPACES` (the backend module mount points from the MOU) and `routes` for endpoints that are live (none yet) |
| `types.ts` | `Realm`, `Id`, `Envelope`, `Page`, `ErrorBody`, `RequestOptions` |

## `services/` (one folder per business area)

| Area | Files | Notes |
|---|---|---|
| `auth/` | `authApi.ts` | `studioLogin`, `currentUser(realm)`, `logout(realm)`. The voter's Google sign-in arrives with the backend |
| `content/` | `classesApi`, `eventsApi`, `newsApi`, `galleryApi` | Public reads, plus Studio CRUD for news and gallery |
| `talent/` | `profilesApi` (public), `talentApi` (Studio roster) | Public profiles show first name + talent ID only |
| `voting/` | `campaignsApi` (public), `studioCampaignsApi`, `organisersApi` | `getCampaign(id)` returns `{ campaign, participants }` sorted by votes |
| `streaming/` | `titlesApi`, `uploadsApi`, `typesApi`, `categoriesApi`, `plansApi`, `adsApi`, `streamSiteApi` | See `09-streaming.md` |
| `academy/` | `liveClassesApi` | Studio CRUD, the public timetable, OBS ingest |
| `contact/` | `contactApi` | Queues messages locally and says so; see "Honest seams" below |
| `studio/` | `overviewApi` | Overview KPIs |
| `store/` | `collectionStore.ts` | Mock tables for the Studio |

Every read takes `{ signal }` and passes it on, so a cancelled query stops its request. Studio-only services say `realm: staff` in their header comment. When they move to `http`, they pass `realm: "staff"` themselves.

### The collection store

`createCollection<T>(key, seed, { idPrefix })` gives a service `list / get / create / update / remove / reset` over rows seeded from `src/data` and persisted in localStorage under `a360:store:v4:<key>` (bump the version when seeds change shape). `createDocument<T>(key, seed)` does the same for one settings document, merging patches one level deep. Studio edits therefore survive a reload.

To start over, clear the site data in the browser, or run `localStorage.clear()` in the console.

### Honest seams

A mock never claims something happened that did not:

- The contact form says delivery is not connected yet and gives the phone number and email.
- Organiser applications resolve as `pending`.

Keep it that way when adding new mocks.

## `queries/`

| Where | What |
|---|---|
| `site/index.ts` | `useClasses`, `useEvents`, `useGallery`, `useProfiles`, `useProfile(id)`, `useCampaigns`, `usePastCampaigns`, `useCampaign(id)`, `useUpcomingClasses`, `useSendMessage`, `useApplyAsOrganiser`, `prefetchSitePath` |
| `staff/index.ts` | `useCollection(resource)`, `useDocument(resource)`; a query factory and a resource per Studio table (`titleQueries`/`titlesResource`, `typeQueries`, `categoryQueries`, `planQueries`, `adsQueries`, `streamSiteQueries`, `talentQueries`, `newsQueries`, `galleryQueries`, `liveClassQueries`, `campaignQueries`, `overviewQueries`); the upload transport; `prefetchStudioPath` |

A resource bundles a table's queries with its writes, e.g. `talentResource = { queries: talentQueries, create, update, remove }`. `useCollection(talentResource)` gives the page `items`, `create`, `update`, `remove`, `isSaving`, `isRemoving`.

## `src/data/`

Plain JS fixtures. **Only services import them** (enforced). They hold records and nothing else. Display helpers such as `daysLeft` and badge styles live in `src/utils/`.

## Adding a resource

1. Add the fixture, `data/things.js`.
2. Add the type to `services/types.ts`, and the service, `services/<area>/thingsApi.ts`. Use `createCollection<Thing>` if the Studio edits it. Reads take `{ signal }`.
3. Add the query factory:
   - For the site, a `thingQueries` in `queries/site/<area>.ts` under `siteRoot`, and a `useThings` hook in `queries/site/index.ts`.
   - For the Studio, `collectionQueries("things", listThings)` and a `thingsResource` in `queries/staff/<area>.ts`, exported from `queries/staff/index.ts`. Pages then call `useCollection(thingsResource)`.
4. If a Studio write changes something the public site shows, list that key in the resource's `alsoInvalidates`.
5. Add the namespace to `api/routes.ts` if it is new.
