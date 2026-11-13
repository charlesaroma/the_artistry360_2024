# 14 — State Management (TanStack Query)

**Rule:** TanStack Query owns everything that comes from the server. React Context owns who is signed in, per realm. `useState` owns the rest. The UI reads and writes data only through query hooks in `src/store/tanstackStore/queries/`.

Status: **built** (phases S1–S5, Sept 2026). The layout follows Joshua's review, checked against the TanStack Query v5 docs; see References. Only realtime still waits on the backend: the hook is wired but stays off until the API serves a socket.

## 1. Where state lives

| Kind | Owner | Examples |
|---|---|---|
| Server state | TanStack Query | titles, campaigns, talent, overview KPIs, the stream-site document |
| Session state | `store/context/AuthContext.jsx` | the signed-in `admin` user (Studio door) and the Google-verified voter (`member`) |
| UI state | `useState` / URL params | open modals, form drafts, filters (`?type=`) |

No Redux or Zustand. Nothing here needs a client store that TanStack Query and Context don't already cover.

## 2. Folder layout

```
src/store/
├── context/
│   └── AuthContext.jsx              ← realms: admin + voter (session only)
└── tanstackStore/
    ├── queryClient.ts               ← the QueryClient, defaults, QueryCache/MutationCache hooks, typed meta
    ├── persist.ts                   ← persister for ["site", …] queries
    ├── notices.ts                   ← background-refresh notices (read by components/ui/NetworkStatus)
    ├── services/
    │   ├── api/                     ← transport: config, client, tokens, error, mock, routes, types
    │   ├── types.ts                 ← domain types: the contract the backend implements
    │   ├── store/collectionStore.ts ← createCollection / createDocument mocks
    │   └── <area>/<thing>Api.ts     ← raw endpoint functions
    ├── queries/
    │   ├── keys.ts                  ← siteRoot, adminRoot, memberRoot, realmRoot
    │   ├── site/<area>.ts + index   ← public reads and the two public forms
    │   └── admin/<area>.ts + index  ← Studio factories, resources, useCollection, useDocument
    └── realtime/
        └── useLiveInvalidation.ts   ← WebSocket → invalidateQueries
```

Joshua's single `queries.ts` is one file per area, so no file passes the 250-line rule, and his `api.ts` is the `services/` folder for the same reason. There is no `queries/member/` yet: the voter's own data (votes used today, boosts) arrives with the backend's Google sign-in and goes there.

## 3. Query factories: one object per area

Keys and query functions are defined together with `queryOptions()`. A key never appears as a literal in a component. Before this, `["studio","streaming-titles"]` was typed out in five files, and one typo meant a silent cache miss.

```ts
// queries/admin/collection.ts builds most Studio factories:
export const titleQueries = collectionQueries<Title>("titles", titles.listTitles, { label: "the library" });
//   titleQueries.all()  → ["admin", "titles"]
//   titleQueries.list() → queryOptions({ queryKey: ["admin","titles","list"], queryFn: ({ signal }) => listTitles({ signal }) })

// queries/site/talent.ts is written out by hand:
export const profileQueries = {
  all: () => [...siteRoot, "profiles"] as const,
  detail: (id: string | undefined) =>
    queryOptions({
      queryKey: [...profileQueries.all(), "detail", id] as const,
      queryFn: id ? ({ signal }) => getProfile(id, { signal }) : skipToken,
      retry: false,
    }),
};
```

- The same object feeds `useQuery`, `queryClient.query` (prefetch and loaders) and `setQueryData`. `getQueryData(titleQueries.list().queryKey)` is typed through `DataTag`.
- Invalidate by prefix: `invalidateQueries({ queryKey: titleQueries.all() })` refreshes every titles query.
- The public hooks (`useClasses`, `useCampaign(id)` …) are one line each over a factory. In the Studio, pages use `useCollection(resource)` / `useDocument(resource)`, or `useQuery(factory.x())` directly.

## 4. Realms in the cache

Every key starts with its realm, so it can be cleared on its own:

| Root | Holds | Persisted |
|---|---|---|
| `["site", …]` | public reads anyone can see | yes (section 6) |
| `["member", memberId, …]` | one voter's own data (with the backend) | never |
| `["admin", …]` | Studio data | never |

- **Sign-out clears the realm.** `removeQueries({ queryKey: realmRoot(realm) })` runs in `signOut(realm)`, and also when a token is cleared, so a 401 clears it too. No Studio rows stay in memory after a admin logout.
- The member root carries the id, so a second account in the same browser never reads the first account's cache.
- Studio services name their realm (`realm: admin` in the file header). When they move to `http`, they pass `realm: "admin"` on every call.

## 5. Query functions: signal and params

- **The `AbortSignal` is passed through.** Every read is `({ signal }) => service({ signal })`, and `mockApi` / `http` honour it. A query that goes stale or unmounts cancels its request.
- **A service is never passed directly as `queryFn`.** That would hand the query context to the service as its first argument.
- **`skipToken`, not `enabled: Boolean(id)`**, for queries waiting on an id. It is type-safe.

## 6. Caching, offline and persistence

Defaults in `queryClient.ts`:

| Option | Value | Why |
|---|---|---|
| `staleTime` | 60 s | Lists feel instant on back-navigation |
| `staleTime` on types and categories | `Infinity` | They change only when admins edit them, and every edit invalidates them |
| `gcTime` | 24 h | At least the persister's `maxAge` |
| `retry` | server errors only, twice | A 404 or 403 will not fix itself |
| `throwOnError` | 5xx on a first load | Goes to `QueryErrorBoundary`; a 4xx stays in the page |
| `refetchOnWindowFocus` | `true` for `["admin"]` (`setQueryDefaults`), `false` elsewhere | Studio data goes stale while an editor has another tab open |
| `networkMode` | `"online"` (default) | Offline queries pause and resume on reconnect |

**Not `staleTime: "static"`.** In 5.104, a static query is never refetched, *even by `invalidateQueries`*. Studio edits and live events would then never show, so we use `Infinity` instead. This was checked in the installed source.

- **Offline banner.** `components/ui/NetworkStatus.jsx` reads `onlineManager` and shows "You're offline. Showing saved data" while queries are paused.
- **Persisted public reads.** `PersistQueryClientProvider` with `createAsyncStoragePersister(localStorage)`, key `a360:query-cache`:
  - `buster` is the build id (`__APP_BUILD__`, from Netlify's `COMMIT_REF`), so a deploy drops old shapes.
  - `maxAge` is 24 h.
  - Only successful `["site", …]` queries are written. Admin and voter data is never put in storage, and a browser test confirms that stays true after using the Studio.

## 7. Mutations

- **Invalidate, don't patch.** A write names what it changed with `meta.invalidates`, and `MutationCache.onSuccess` refetches those keys. `mutateAsync` resolves after the refetch, so forms close on fresh data.
- **Resources.** `useCollection(resource)` builds create/update/remove mutations whose `meta.invalidates` is the resource's root plus `alsoInvalidates`. For example, saving a live class also refreshes the public `/classes` timetable.
- **Serial saves.** `useDocument` gives each settings document a mutation `scope`, so two quick saves of the stream-site settings land in order.
- **Optimistic updates** only where waiting is visible. On the stream site, the watchlist toggle and ratings snapshot, patch, roll back on error and invalidate on settle.
- **`mutationKey` + `useMutationState`** is the pattern for showing a mutation's progress far from where it started. The Studio upload dock doesn't need it, since uploads run in `UploadsProvider` rather than as mutations.
- Mutations never retry and are never queued offline: the two public forms (`useSendMessage`, `useRequestCampaign`), payments and votes.

## 8. Loading and errors

- **Prefetch on intent.** Hovering or focusing a navbar link (`prefetchSitePath`) or a Studio sidebar link (`prefetchStudioPath`) warms that page's queries while its chunk loads. This uses `queryClient.query(options)`, the 5.104 replacement for `prefetchQuery`.
- **Background failures** raise a notice ("Couldn't refresh the gallery. Showing what we had."). This happens only when the query already had data; a first-load error shows in the page. Each query's `meta.label` names it.
- **Server failures** on a first load throw to `components/layout/QueryErrorBoundary.jsx`, which wraps the outlet in `SiteLayout` and `StudioLayout`. "Try again" resets the failed queries, and navigating away clears the error.
- Don't rest-destructure a query result (`const { data, ...rest }`); the ESLint plugin flags it.

## 9. Auth and token isolation (Joshua point 1)

**Frontend, in place:**
- `tokens.ts` has one slot per realm, and `client.ts` sends the token for the realm the call names.
- `AuthContext` holds two users and clears a realm's cache when it signs out.
- The admin door is `StudioDashboard/pages/1.auth/`, with its own schema, and `RequireAuth` and `AuthCard` live in `StudioDashboard/components/auth/`.
- ESLint blocks site code from importing the Studio, and the Studio from importing site pages.

**Backend contract** (see `12-backend-integration.md`):
- A **different signing secret per realm**, and `aud: "admin" | "member"` in every access token. Admin middleware rejects `aud: "member"` even when the signature is valid, so a member token cannot be replayed at the Studio.
- Separate refresh cookies, both httpOnly and SameSite=strict: `a360_rt_staff` (`Path=/api/v1/auth/studio`) and `a360_rt_member`.
- Separate login endpoints. 2FA and rate limiting apply only to the admin one.
- Access tokens move from sessionStorage to memory.

## 10. Who signs in where

| Surface | Who signs in | How |
|---|---|---|
| theartistry360.com (public site) | nobody, except voters | Google sign-in from the vote prompt, only to claim the free daily vote or boost. No login, signup or password pages. |
| Studio (`/studio`) | admins only | `/studio/login` (`StudioDashboard/pages/1.auth`) |
| stream.theartistry360.com | members (viewers) | the stream site's own `1.auth` (sign-in, sign-up); see its `docs/07-state-management.md` |

Both sites talk to one API. The Studio is where content is written, and the stream site reads it.

## 11. The Studio drives the stream site

An admin's upload or edit in `StudioDashboard/` has to show up on stream.theartistry360.com without anyone redeploying. The chain:

1. A Studio mutation (e.g. publish a title in Streaming › Library) calls the API with the admin token, and its `meta.invalidates` refreshes the Studio's own lists.
2. The API stores the change and emits an event on the public channel: `{ entity: ["site","titles"] }`.
3. Every open stream-site tab invalidates that key and refetches, so the title appears in rows, Films and search. Tabs opened later simply fetch fresh data.

| Studio module | Event | Stream site refetches |
|---|---|---|
| Streaming › Library (upload, publish, edit) | `["site","titles"]` | home rows, films, title page, search |
| Streaming › Types & Categories | `["site","types"]`, `["site","categories"]` | filters, chips |
| Streaming › Subscriptions | `["site","plans"]` | plans page, paywall |
| Streaming › Ads | `["site","ads"]` | the player's pre-roll |
| Streaming › Stream Site | `["site","stream-site"]` | hero, row order, announcement, WhatsApp links |

Scheduled titles and episodes go live with no Studio edit at all. The API's release job emits `["site","titles"]` at `releaseAt` (`17-api-server.md` section 8), and visibility is computed, never switched: `isLive()` in `utils/streaming.js`.

**Until the backend exists, a Studio edit does not reach the stream site.** Each app reads its own mock copy, on different origins. The two `services/types.ts` files hold the shared shapes, and the stream's is the superset (series seasons, trailers, captions and public ratings are read there but not yet editable in the Studio).

## 12. Realtime with Socket.IO

`realtime/useLiveInvalidation.ts`, mounted twice:
- `useLiveInvalidation("public")` in `AppProviders`, for every visitor.
- `useLiveInvalidation("admin")` in `StudioLayout`.

It is off until `VITE_REALTIME_URL` (the API origin, e.g. `https://api.theartistry360.com`) is set (`.env.development` and `.env.production` set it), and `socket.io-client` only loads then. The stream site (`useLiveInvalidation("public" | "member")`) and the Flutter app implement the same contract. The server side is in `17-api-server.md` section 8.

| Namespace | Auth | May touch |
|---|---|---|
| `/public` | none | `["site", …]` |
| `/member` | member token | `["site", …]`, `["member", …]` |
| `/admin` | admin token | `["site", …]`, `["admin", …]` |

- **Auth** is in the Socket.IO handshake: `io(origin + "/admin", { auth: { token } })`. The token is read again on every reconnect; a sign-in reconnects with it and a sign-out disconnects.
- **One event:** `invalidate`, payload `{ "entity": ["site","titles"], "id"?: "ttl_001" }`. It carries *what changed*, never the data.
- **Clients invalidate `entity` as a prefix and ignore `id`.** `["site","titles"]` covers the list, every detail page and search, because detail keys are `["site","titles","detail",id]`. Appending the id would match nothing. Only mounted queries refetch.
- **Roots are checked on the client too.** An event outside the namespace's roots is ignored, so a public event can never reach Studio data.
- **Reconnects** back off up to 30 s, then invalidate every root the namespace allows, to catch anything missed while disconnected.
- Once a key is covered by events, its `staleTime` can go up (5–10 min). Polling is never used.

Verified 11 Oct 2026 against a stand-in Socket.IO server:
- events with an id refresh lists and detail pages;
- `["admin", …]` on `/public` is ignored;
- `/admin` opens only when signed in, and sends the admin token;
- clients catch up after a server restart.

## 13. Domain isolation (Joshua point 4)

- **Now.** One `QueryClient`, with realm-rooted keys (section 4), realm clearing on sign-out, the Studio as its own lazy chunk, and ESLint walls both ways. At this size, that is enough isolation.
- **Split the Studio into its own repo** (`studio.theartistry360.com`) when any of these is true: its code measurably slows the public site, separate teams own it, or the backend wants a separate origin for admin cookies. `src/store/` plus `StudioDashboard/` make that a folder move.

## 14. TypeScript (store layer)

- `tsconfig.json`: `allowJs`, `checkJs: false`, `strict`, `noEmit`, `paths: { "@/*": ["./src/*"] }`. Run `npm run typecheck`.
- `services/api/types.ts` holds the transport types. `services/types.ts` holds one type per resource; the streaming ones are written out, and the rest derive from their fixtures until their modules go live.
- The UI stays `.jsx` and gets inferred types through `queryOptions`.

## 15. Tooling

- `@tanstack/eslint-plugin-query` (`flat/recommended`) and `typescript-eslint` are on.
- `no-restricted-imports`:
  - UI may import `queries/**` and `store/context/**`, never `services/**` or the transport.
  - Queries may not import screens.
  - The transport imports nothing above it.
- Devtools render nothing in production.

## 16. Phases

| # | Phase | Status |
|---|---|---|
| S1 | `api/`, `services/`, `context/` moved into `src/store/` | done |
| S2 | TypeScript toolchain, `types.ts`, transport and services converted, `signal` passed through | done |
| S3 | Query factories per area, no literal keys, realm roots and clearing, `useCollection`/`useDocument` on `meta.invalidates` | done |
| S4 | Query ESLint plugin, retry/throwOnError/notice defaults, `site` persistence, offline banner, error boundary, hover prefetch | done |
| S5 | WebSocket invalidation hook | done on the client; waits for the backend's socket |

Verified with `npm run typecheck`, `npm run lint`, `npx vite build`, and a Chrome pass of every site and Studio route. That pass included adding and deleting a category, signing out, and checking that only `site` keys are persisted. The stream site did the same; see its `docs/07-state-management.md`.

## References

- TanStack Query v5 guides: Overview, Important Defaults, Query Keys, Query Options, Query Cancellation, Disabling Queries (`skipToken`), Mutations, Optimistic Updates, Prefetching, Network Mode, Suspense, Render Optimizations, `persistQueryClient` (tanstack.com/query/latest).
- TkDodo: *Effective React Query Keys*, *The Query Options API*, *React Query Error Handling*, *Using WebSockets with React Query* (tkdodo.eu/blog).
- Installed: `@tanstack/react-query` 5.104, which adds `queryClient.query()` and deprecates `prefetchQuery`, `fetchQuery` and `ensureQueryData`.

## When a request fails: retries, quiet reads, and the error box

- **Reads are retried before anyone sees an error** (`store/tanstackStore/retry.ts`): up to 3 more tries after a server error (5xx) or a lost connection, waiting 1 s, 2 s, 4 s (5 s at most). A 404 or 422 is never retried. **Writes never retry** (votes, payments, saves), so nothing is sent twice.
- **When a page cannot load** (`components/layout/QueryErrorBoundary.jsx`, around the page area of the site, the Studio and the organiser dashboard): most often the site was updated while the page was open, so the next page's file has a new name (Safari words it as `'text/html' is not a valid JavaScript MIME type`). The box therefore says, calmly, **"This page has been updated"** ("Let's reload this page" for any other cause, "You're offline" when the device is), with **one button: "Reload this page"**, and **reloads the page by itself once** (`utils/autoReload.js`: once per tab and address within two minutes, so a real outage cannot loop; offline it waits for the connection; with storage blocked only the button is offered). It appears only after a page failed to load, never on a page that loaded, so someone voting or paying is not reloaded. A small Reference line (the failed request's `requestId`, else the time) and, on the public site, a WhatsApp link carry the details; the technical error text is not shown (it goes to the report below). The layout clears the floating header, keeps the button above the fold on small phones, and is full width with a 48 px button. Copy is in `utils/errorCopy.js`. The home page's News & Events strip has its own small box (`SectionBoundary.jsx`) with the same single button and no automatic reload.
- **Data that only adds to a page is "quiet"** (`useEventsQuiet`, `useTicketEventsQuiet`, `useTicketEventQuiet`, `useCommunity`): the Get tickets buttons and badges, the posts under a story, the community link. If one fails the page is drawn without it; it must never replace the page. Use the plain hook only for what the page cannot show without.
- **One section can fail on its own** (`components/layout/SectionBoundary.jsx`, used around the home page's News & Events strip): only that section shows a small "didn't load, try again" card.
- **Reports from phones** (`src/utils/reportError.js`, `netlify/functions/client-error.mjs`): when the error box appears on the live site, a short report is written to our own function log (Netlify: Logs → Functions → `client-error`): what failed (error name and message, or the API call and its HTTP status), the page path (never the query string), the Reference, and the device (browser string, language, screen size, the connection type and memory Android Chrome reports, the build). No cookies, accounts or form data. At most 3 per visit, each failure once; same-origin JSON only, small, known fields only. The box also prints a one-line detail under the Reference, so a screenshot is enough. This is how a problem that only shows on some phones (an old Android browser, an in-app browser, a weak connection) is identified.
- **Storage must never take the site down:** `window.localStorage` can throw when a phone blocks site data, so the cache saver (`store/tanstackStore/persist.ts`) probes it first and falls back to memory.
