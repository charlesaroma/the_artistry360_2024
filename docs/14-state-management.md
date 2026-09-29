# 14 — State Management (TanStack Query)

**Rule:** TanStack Query owns everything that comes from the server. React Context owns who is signed in, per realm. `useState` owns the rest. The UI reads data only through query hooks in `src/store/tanstackStore/queries/`.

Status: **target**. Today's layout is in `03-data-layer.md`. The phases at the end move us here one step at a time. The layout follows Joshua's review (Sept 2026), checked against the TanStack Query v5 docs; see References.

## 1. Where state lives

| Kind | Owner | Examples |
|---|---|---|
| Server state | TanStack Query | titles, campaigns, talent, overview KPIs, the stream-site document |
| Session state | `store/context/AuthContext.jsx` | the signed-in `staff` user (Studio door) and the Google-verified voter (`member`) |
| UI state | `useState` / URL params | open modals, form drafts, filters (`?type=`) |

No Redux or Zustand. Nothing here needs a client store that TanStack Query and Context don't already cover.

## 2. Folder layout (target)

```
src/store/
├── context/
│   └── AuthContext.jsx              ← realms: staff + voter (session only)
└── tanstackStore/
    ├── queryClient.ts               ← the QueryClient, defaults, QueryCache/MutationCache hooks
    ├── services/
    │   ├── api/                     ← transport (was src/api): config, client, tokens, error, mock, routes, types
    │   ├── store/                   ← createCollection mocks (was services/store)
    │   └── <area>/<thing>Api.ts     ← raw endpoint functions (was src/services/<area>)
    ├── queries/
    │   ├── site/<area>.ts           ← public reads (was hooks/useSiteData.js)
    │   ├── member/<area>.ts         ← the Google-verified voter's own data (free vote used today, boosts)
    │   └── staff/<area>.ts          ← Studio reads and mutations (replaces inline keys in pages)
    └── realtime/
        └── useLiveInvalidation.ts   ← WebSocket → invalidateQueries (phase S5)
```

Joshua's single `queries.ts` becomes one file per area, so no file passes the 250-line rule. `api.ts` becomes the `services/` folder for the same reason.

## 3. Query factories: one object per area

Keys and query functions are defined together with `queryOptions()`. A key never appears as a literal in a component. Today `["studio","streaming-titles"]` is typed out in five files, and one typo means a silent cache miss.

```ts
// store/tanstackStore/queries/staff/titles.ts
export const titleQueries = {
  all: () => ["staff", "titles"] as const,
  lists: () => [...titleQueries.all(), "list"] as const,
  list: (filters: TitleFilters = {}) =>
    queryOptions({
      queryKey: [...titleQueries.lists(), filters],
      queryFn: ({ signal }) => titlesApi.list(filters, { signal }),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...titleQueries.all(), "detail", id],
      queryFn: ({ signal }) => titlesApi.get(id, { signal }),
    }),
};
```

- The same object feeds `useQuery`, `useSuspenseQuery`, `prefetchQuery`, `ensureQueryData` and `setQueryData`. `getQueryData(titleQueries.detail(id).queryKey)` is typed through `DataTag`.
- Invalidate by prefix. `invalidateQueries({ queryKey: titleQueries.all() })` refreshes the lists and the details.
- Thin wrappers (`useTitles`) are optional. `useQuery(titleQueries.list())` in a component is fine.

## 4. Realms in the cache

Every key starts with its realm, so it can be cleared on its own:

| Root | Holds | Persisted |
|---|---|---|
| `["site", …]` | public reads anyone can see | yes (section 6) |
| `["member", memberId, …]` | one member's own data | never |
| `["staff", …]` | Studio data | never |

- **Sign-out clears the realm.** `queryClient.removeQueries({ queryKey: [realm] })` runs in `signOut(realm)` and in the `onTokenChange` branch that fires when a token is cleared, so a 401 clears it too. Today `signOut` leaves Studio data in memory.
- The member root carries the id, so a second account in the same browser never reads the first account's cache.
- Studio query functions always pass `realm: "staff"` to `http`. The factory does it, not the page.

## 5. Query functions: signal and params

- **Pass the `AbortSignal` through.** `queryFn: ({ signal }) => api.get(id, { signal })`. `http` already accepts `signal` (`api/client.js`). A query that uses its signal is cancelled when it goes stale or unmounts, so a fast typist in search never waits on old requests.
- **Never pass a service directly as `queryFn`.** `queryFn: getClasses` hands the query context to `getClasses` as its first argument. It is harmless today and a bug the moment the service takes a parameter.
- **`skipToken`, not `enabled: Boolean(id)`**, for queries waiting on an id: `queryFn: id ? () => get(id) : skipToken`. It is type-safe. Keep `enabled` only where a manual `refetch()` is needed.

## 6. Caching, offline and persistence

Defaults in `queryClient.ts`:

| Option | Value | Why |
|---|---|---|
| `staleTime` | 60 s | Unchanged. Lists feel instant on back-navigation. |
| `staleTime` on types, categories, plans | `"static"` | Never refetched on focus or mount; invalidated only by a mutation or a socket event. |
| `gcTime` | 24 h | Must be at least the persister's `maxAge`. |
| `retry` | `(n, err) => err.status >= 500 && n < 2` | Never retry a 4xx: a 404 or 403 will not fix itself. |
| `refetchOnWindowFocus` | `true` for `staff/*`, `false` for `site/*` | Studio data goes stale while an editor has another tab open. |
| `networkMode` | `"online"` (default) | Offline queries pause and resume on reconnect. |

- **Offline banner.** When `fetchStatus === "paused"`, show "Offline — showing saved data" instead of a spinner. `isPending` alone cannot tell offline from loading.
- **Persist public reads only**, with `PersistQueryClientProvider` and `createAsyncStoragePersister({ storage: localStorage })`:
  - `buster`: the app version, so a deploy drops old shapes.
  - `maxAge`: 24 h.
  - `dehydrateOptions.shouldDehydrateQuery`: `query.queryKey[0] === "site"` and the query succeeded.
  - `member` and `staff` data is never written to storage.
- Adds `@tanstack/react-query-persist-client` and `@tanstack/query-async-storage-persister`.

## 7. Mutations

- **Invalidate, don't patch.** After a write, refetch what it touched (`useCollection` already works this way).
- **Declare what a mutation invalidates** through `meta`, handled once in `MutationCache.onSuccess`:
  ```ts
  mutationOptions({ mutationFn: titlesApi.update, meta: { invalidates: [titleQueries.all()] } })
  ```
  `useCollection` and `useDocument` are rebuilt on this. Upload finish, library and catalog then share one rule instead of three `invalidateQueries` calls.
- **`mutationKey` + `useMutationState`** for progress shown far from where the mutation started, e.g. the Studio `UploadDock` reading uploads started in the wizard.
- **`scope: { id }`** to run saves one after another where order matters, e.g. repeated patches to the stream-site document.
- **Optimistic updates** only where waiting is visible:
  - Shown in one place: render `variables` while `isPending`, and nothing is written to the cache.
  - Shown in several places (vote counts, watchlist): `onMutate` → `cancelQueries` → snapshot → `setQueryData`, then roll back in `onError` and invalidate in `onSettled`.
- Mutations do not retry by default. Keep it so for payments and votes. They are never queued offline.

## 8. Loading and errors

- **Prefetch on intent.** Call `queryClient.prefetchQuery(options)` on hover or focus of Studio sidebar links and title cards. Combined with the lazy chunk, the page and its data arrive together.
- Suspense is optional per page (`useSuspenseQuery` + `QueryErrorResetBoundary`), and the Studio shell already has a `Suspense` boundary. Adopt it page by page, not all at once.
- **Global error toasts** come from `QueryCache.onError`, **only when the query already had data**. That means a background refresh failed; first-load errors show in the page.
- `throwOnError: (err) => err.status >= 500` sends server failures to the route error boundary. A 4xx stays in the page (a 404 redirects, for example).
- Don't rest-destructure a query result (`const { data, ...rest }`). It turns off tracked-props render optimisation. Keep `select` functions stable (defined outside the component, or memoised).

## 9. Auth and token isolation (Joshua point 1)

**Frontend, already in place.** Keep it.
- `tokens.js` has one slot per realm.
- `client.js` sends the token for the realm the call names.
- `AuthContext` holds two users.
- The staff door is `StudioDashboard/pages/1.auth/`, with its own schema.
- ESLint blocks site code from importing the Studio, and the Studio from importing site pages.

**Backend contract** (see `12-backend-integration.md`):
- A **different signing secret per realm**, and `aud: "staff" | "member"` in every access token. Staff middleware rejects `aud: "member"` even when the signature is valid, so a member token cannot be replayed at the Studio.
- Separate refresh cookies, both httpOnly and SameSite=strict: `a360_rt_staff` (`Path=/api/v1/auth/studio`) and `a360_rt_member`.
- Separate login endpoints. 2FA and rate limiting apply only to the staff one.
- Access tokens move from sessionStorage to memory.

## 10. Who signs in where

| Surface | Who signs in | How |
|---|---|---|
| theartistry360.com (public site) | nobody, except voters | Google sign-in from the vote prompt, only to claim the free daily vote or boost. No login, signup or password pages. |
| Studio (`/studio`) | staff and admins only | `/studio/login` (`StudioDashboard/pages/1.auth`) |
| stream.theartistry360.com | members (viewers) | the stream site's own `1.auth` (sign-in, sign-up); see its `docs/07-state-management.md` |

Both sites talk to one API. The Studio is where content is written, and the stream site reads it.

## 11. The Studio drives the stream site

An admin's upload or edit in `StudioDashboard/` has to show up on stream.theartistry360.com without anyone redeploying. The chain:

1. A Studio mutation (e.g. publish a title in Streaming › Library) calls the API with the staff token, and its `meta.invalidates` refreshes the Studio's own lists.
2. The API stores the change and emits an event on the public channel: `{ entity: ["site","titles"] }`.
3. Every open stream-site tab invalidates that key and refetches, so the title appears in rows, Films and search. Tabs opened later simply fetch fresh data.

| Studio module | Event | Stream site refetches |
|---|---|---|
| Streaming › Library (upload, publish, edit) | `["site","titles"]` | home rows, films, title page, search |
| Streaming › Types & Categories | `["site","types"]`, `["site","categories"]` | filters, chips |
| Streaming › Subscriptions | `["site","plans"]` | plans page, paywall |
| Streaming › Ads | `["site","ads"]` | the player's pre-roll |
| Streaming › Stream Site | `["site","stream-site"]` | hero, row order, announcement, WhatsApp links |

Until the backend exists, both apps read their own mock copy, so a Studio edit does **not** reach the stream site yet. `docs/09-streaming.md` and the stream repo's `03-data-contract.md` hold the shared shapes, so each side's keys and types must match the other's.

## 12. Realtime with WebSockets (lands with the backend)

Events carry **what changed**, not the data. The client invalidates, and only mounted queries refetch:

```ts
socket.onmessage = (e) => {
  const { entity, id } = JSON.parse(e.data); // { entity: ["site", "stream-site"] }
  queryClient.invalidateQueries({ queryKey: id ? [...entity, id] : entity });
};
```

- One socket per realm. The staff socket authenticates with the staff token. The public channel needs none and only ever names `["site", …]` keys.
- On reconnect, invalidate the whole realm root to catch anything missed.
- Example: the Studio saves Stream Site settings, the API emits `{ entity: ["site","stream-site"] }`, and every open stream-site tab refetches.
- Once a key is covered by sockets, raise its `staleTime` (5–10 min). Polling is never used.

## 13. Domain isolation (Joshua point 4)

- **Now.** One `QueryClient`, with realm-rooted keys (section 4), realm clearing on sign-out, the Studio as its own lazy chunk, and ESLint walls both ways. At this size, that is enough isolation.
- **Split the Studio into its own repo** (`studio.theartistry360.com`) when any of these is true: its code measurably slows the public site, separate teams own it, or the backend wants a separate origin for staff cookies. `src/store/` plus `StudioDashboard/` make that a folder move.

## 14. TypeScript (store layer only)

- Add `typescript` and `typescript-eslint`. Replace `jsconfig.json` with `tsconfig.json` (`allowJs`, `strict`, `noEmit`, `paths: { "@/*": ["src/*"] }`). Add `npm run typecheck` (`tsc --noEmit`). Vite already compiles `.ts`.
- Start with `services/api/types.ts`: the envelope (`{ data, meta }`), `ApiError`, and one type per resource (Title, Campaign, Talent, LiveClass…). These are the contract the backend implements.
- Convert transport, then services, then queries. The UI stays `.jsx`, and `queryOptions` carries the types to it.

## 15. Tooling

- Enable `@tanstack/eslint-plugin-query` (`flat/recommended`). It is installed but switched off today. It catches unstable query clients, missing key dependencies and rest destructuring.
- Tighten `no-restricted-imports`: UI may import `@/store/tanstackStore/queries/**` and `@/store/context/**`, and never `@/store/tanstackStore/services/**`.
- Keep the Devtools (they render nothing in production).

## 16. Migration phases

Each phase ends with lint, typecheck, build and a browser pass.

| # | Phase | Touches | Status |
|---|---|---|---|
| S1 | Move `api/`, `services/`, `context/` into `src/store/`; update `@/` imports and ESLint paths | mechanical | pending |
| S2 | TypeScript toolchain and `types.ts`; convert transport and services; pass `signal` through | `services/**` | pending |
| S3 | Query factories per area; replace every literal key; realm roots; realm clearing on sign-out; `useCollection`/`useDocument` on `meta.invalidates` | `queries/**`, `AuthContext` | pending |
| S4 | Query ESLint plugin; retry/throwOnError/toast defaults; persistence of `site` keys; offline banner; hover prefetch | `queryClient.ts`, UI | pending |
| S5 | WebSocket invalidation (after backend auth) | `realtime/` | pending |

The stream site follows the same phases; see its `docs/07-state-management.md`.

## References

- TanStack Query v5 guides: Overview, Important Defaults, Query Keys, Query Options, Query Cancellation, Disabling Queries (`skipToken`), Mutations, Optimistic Updates, Prefetching, Network Mode, Suspense, Render Optimizations, `persistQueryClient` — tanstack.com/query/latest.
- TkDodo: *Effective React Query Keys*, *The Query Options API*, *React Query Error Handling*, *Using WebSockets with React Query* — tkdodo.eu/blog.
- The docs site shows `queryClient.query()` in places. It is newer than our installed 5.103, so use `prefetchQuery` / `ensureQueryData` until we upgrade.
