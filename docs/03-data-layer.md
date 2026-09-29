# 03 — Data Layer

> This page describes the layout as it is today. The target, `src/store/` with query factories and TypeScript, is in `14-state-management.md`.

**Rule:** the UI asks a service. The service decides whether the answer comes from a fixture or the API. Swapping one for the other changes the service file only.

## Layers

```
component ──▶ hook (React Query) ──▶ service ──▶ api/mock.js   (today)
                                             └─▶ api/client.js (http, when a route is live)
```

## `src/api/` (transport; knows nothing about the domain)

| File | Role |
|---|---|
| `config.js` | Base URL, version, timeout, `useMockApi`; `apiUrl(path, params)` |
| `client.js` | `http.get/post/patch/put/del/list`. Every call names a realm (`member` or `staff`) and sends that realm's bearer token. On a 401 it clears the token, and the auth context signs that realm out |
| `tokens.js` | One token slot per realm (sessionStorage while mocking) and `onTokenChange` |
| `error.js` | `ApiError` with `status`, `code`, `fieldErrors`; mirrors the backend error body `{ error: { code, message, details } }` |
| `mock.js` | `mockApi(resolver, ms)` and `mockDelay`; throws the same `ApiError` |
| `routes.js` | `API_NAMESPACES`, the backend module mount points from the MOU, and `routes` for endpoints that are live (none yet) |

## `src/services/` (one folder per business area)

| Area | Files | Notes |
|---|---|---|
| `auth/` | `authApi.js` | `studioLogin`, `currentUser(realm)`, `logout(realm)`. The voter's Google sign-in arrives with the backend |
| `content/` | `classesApi`, `eventsApi`, `newsApi`, `galleryApi` | Public reads, plus Studio CRUD for news and gallery |
| `talent/` | `profilesApi` (public), `talentApi` (Studio roster) | Public profiles show first name + talent ID only |
| `voting/` | `campaignsApi` (public), `studioCampaignsApi`, `organisersApi` | `getCampaign(id)` returns `{ campaign, participants }` sorted by votes |
| `streaming/` | `titlesApi`, `uploadsApi`, `liveClassesApi`, `typesApi`, `categoriesApi` | See `09-streaming.md` |
| `contact/` | `contactApi` | Queues messages locally and says so; see "Honest seams" below |
| `studio/` | `overviewApi` | Overview KPIs |
| `store/` | `collectionStore.js` | Mock tables for the Studio |

### The collection store

`createCollection(key, seed, { idPrefix })` gives a service `list / get / create / update / remove / reset` over rows seeded from `src/data` and persisted in localStorage under `a360:store:v4:<key>` (bump the version when seeds change shape). Studio edits therefore survive a reload.

To start over, clear the site data in the browser, or run `localStorage.clear()` in the console.

### Honest seams

A mock never claims something happened that did not:

- The contact form says delivery is not connected yet and gives the phone number and email.
- Organiser applications resolve as `pending`.

Keep it that way when adding new mocks.

## `src/data/`

Plain JS fixtures. **Only services import them** (enforced). They hold records and nothing else. Display helpers such as `daysLeft` and badge styles live in `src/utils/`.

## Adding a resource

1. Add the fixture, `data/things.js`.
2. Add the service, `services/<area>/thingsApi.js`. Use `createCollection` if the Studio edits it.
3. Add a hook: a `useThings` in `hooks/useSiteData.js` for the site, or `useCollection("things", thingsApi)` in the Studio.
4. Add the namespace to `api/routes.js` if it is new.
