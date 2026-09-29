# 12 — Backend Integration

**Rule:** move one service at a time from `mockApi` to `http`, and add its path to `api/routes.js` in the same commit. Components never change.

The backend is a separate repo (MERN per MOU 4.1: Node + Express + MongoDB), deployed on DigitalOcean (MOU 4.3) at `api.theartistry360.com`. Structure it like `belioras-backend`: a modular monolith with `src/modules/<domain>/<domain>.{routes,controller,service,repository}.js`. Module names match `API_NAMESPACES`.

## Contract

- **Base:** `/api/v1`. Same origin through the Netlify proxy (`/api/*`) and the Vite dev proxy (`:5000`).
- **Success:** `{ data }`, or `{ data, meta }` for paged lists.
- **Failure:** `{ error: { code, message, details?, requestId } }`. `details.fieldErrors` is keyed by field so forms can show them (`ApiError.fieldErrors`).
- **Auth:**
  - Short-lived bearer access token per realm.
  - httpOnly, SameSite=strict refresh cookie scoped per realm.
  - The admin realm gets 2FA and rate limiting on `/auth/studio/login`.
  - Tokens move from sessionStorage to memory, as in belioras `src/api/tokens.js` (here `src/store/tanstackStore/services/api/tokens.ts`).

## Endpoints the frontend already expects

| Service function | Method + path |
|---|---|
| `auth.studioLogin` | `POST auth/studio/login` |
| voter Google sign-in (vote prompt) | `POST auth/google` (verifies the Google ID token and issues a `member`-realm token) |
| `auth.currentUser(realm)` / `logout` | `GET auth/me`, `POST auth/logout` |
| `content.getClasses` | `GET content/programmes` |
| `content.listEvents` | `GET content/events?upcoming=true` |
| `news.*` | `GET/POST content/news`, `PATCH/DELETE content/news/:id` |
| `gallery.getGallery` / Studio CRUD | `GET gallery`, `POST/PATCH/DELETE gallery/:id` (images via `media`) |
| `profiles.listProfiles` / `getProfile` | `GET talent/profiles`, `GET talent/profiles/:slug` |
| `bookings.requestBooking` | `POST talent/bookings` (public; rate limit per IP, re-validate every field, reject unknown talent IDs, drop honeypot hits) |
| `bookings.list/update/delete/setStatus` | `GET talent/bookings`, `PATCH talent/bookings/:id`, `PATCH talent/bookings` (bulk status), `DELETE talent/bookings` (bulk) (admin only; guest contact details) |
| `monologues.listMonologues` | `GET talent/:talentId/monologues` (public) |
| `monologues.*` (Studio) | `GET/POST talent/monologues`, `PATCH/DELETE talent/monologues/:id` (admin; YouTube links must carry a valid video ID; uploads go to the video provider, store its https playback URL) |
| `talent.*` (Studio; one list for Studio and site) | `GET/POST talent`, `PATCH/DELETE talent/:id` (admin only; carries surname, phone, email). The server assigns `talentId` (T-NNN, never reused); `GET talent/profiles` returns published talent through the allowlist only |
| `campaigns.listCampaigns` / `getCampaign` | `GET voting/campaigns`, `GET voting/campaigns/:id` (includes leaderboard) |
| free vote | `POST voting/campaigns/:id/votes` with the OTP token; fingerprint and IP are checked on the server |
| boost / VIP | `POST payments/orders`, which returns the PesaPal redirect; `POST payments/pesapal/ipn` confirms it |
| `organisers.applyAsOrganiser` | `POST organisers` → `pending` |
| `contact.sendMessage` | `POST enquiries` |
| `studio.getOverview` | `GET analytics/overview` (revenue by month and source, members, approval queues). Streaming and voting parts are already computed from their own services |
| `streaming.titles*` | `GET/POST streaming/titles`, `PATCH/DELETE streaming/titles/:id` |
| `streaming.requestDirectUpload` | `POST streaming/uploads`, which returns `{ assetId, uploadUrl }` (tus) |
| `streaming.waitForProcessing` | `GET streaming/assets/:id` (updated by the provider webhook) |
| `academy.liveClasses*` / `getIngest` | `GET academy/live-classes?upcoming=true` (public timetable), `POST/PATCH/DELETE …/:id`, `GET …/:id/ingest` (admin only, not cached) |
| `streaming.plans*` / `listSubscribers` | `GET/POST streaming/plans`, `PATCH/DELETE …/:id`; `GET streaming/subscribers` (Finance role) |
| `streaming.ads` | `GET/PATCH streaming/ads` |
| `streaming.streamSite` | `GET stream/site` (public, read by the stream site), `PATCH stream/site` (admin) |
| `streaming.types*` | `GET/POST streaming/types`, `PATCH/DELETE …/:id` (409 while in use) |
| `streaming.categories*` | `GET/POST streaming/categories`, `PATCH/DELETE …/:id` |

## Swapping a service

```ts
// store/tanstackStore/services/content/newsApi.ts
import { http } from "@/store/tanstackStore/services/api/client";
import { useMockApi } from "@/store/tanstackStore/services/api/config";

export const listArticles = ({ signal }: RequestOptions = {}) =>
  useMockApi
    ? mockApi(articles.list, 250, signal)
    : http.get<Article[]>("content/news", { realm: "admin", signal });
```

The query factory, the hook and the page do not change.

Or drop the mock branch entirely once the route is stable. Then remove the fixture from `src/data/` if nothing else reads it.

## Security already in place (frontend)

- **Links entered in the Studio** (trailer, ad tag, announcement, WhatsApp links, images) accept only `https://` links, or a page on the site where a page makes sense (`utils/links.js`). `z.string().url()` alone accepts any scheme, `javascript:` and `data:` included, so never use it bare. The stream site checks the same links again before showing them (`safeHref`).
- **No open redirects:** the stream site's `?next=` after sign-in, sign-up and payment only ever goes to a page on the site (`safeNext`).
- **Security headers** on both sites (`public/_headers`): no framing (clickjacking), no MIME sniffing, a strict referrer policy, camera, microphone, location and payment off, HSTS, and a cross-origin opener policy that still allows Google sign-in popups.
- **Admin and member realms:** separate tokens, and each realm's cached data is removed on sign-out (`14-state-management.md`).

## Security items that must land with the backend

- A full Content-Security-Policy, once every script, image, font and media origin is fixed (Mux, the ad tag, PesaPal, Google).

- Delete `data/admins.js` and the mock login paths.
- Server-side role checks on every Studio route (MOU 3C roles).
- PesaPal IPN verification. The UI never marks a payment as paid.
- Free-vote checks (OTP, fingerprint, hashed IP) on the server.
- Signed, expiring video URLs; the provider webhook signature is verified.
- Daily MongoDB backups (MOU 4.4). Personal data handled under Uganda's Data Protection and Privacy Act 2019 (MOU 14.2).

## History

The February 2026 MERN guide (Mongo schemas for users, talent, news, gallery, campaigns, votes, inquiries; JWT walkthrough) can be recovered with `git show 10ba4e1^:BACKEND_INTEGRATION_GUIDE.md`, and the hosting guide with `git show 3d770cb^:HOSTING_DEPLOYMENT_GUIDE.md`. Their schemas are a starting point. This contract supersedes their routes.
