# 17 — The API Server (one Node.js server for everything)

**Rule:** one API serves every client: theartistry360.com with the Studio, stream.theartistry360.com, and the Flutter app. One set of accounts, one catalogue, one set of payments. **Every endpoint path is in `12-backend-integration.md`, the one list for all clients.** This doc is the design: what the three clients need from the server, and why.

Status: design, updated 1 October 2026 for in-app payments and the app's Account screens. **Built by Joshua**, in a separate repo, `artistry360-api`, at `api.theartistry360.com`. The frontends (both websites, the Studio and the app) are built against this contract on demo data. Each switches to the API one area at a time, with no screen changes.

**Example responses:** the app repo's `assets/demo/*.json` hold exact response bodies, made from the stream site's seed data. They cover titles, site, types, categories, comments, the payments catalog, legal pages and FAQ. The app parses them with the same models it uses for the live API, so a response that matches them works.

## 1. One server, three clients

| Client | Reaches the API | Signed in by |
|---|---|---|
| theartistry360.com + Studio | Same origin through the Netlify `/api` proxy | Bearer access token in memory; httpOnly refresh cookie per realm (member, admin) |
| stream.theartistry360.com | Same origin through its Netlify proxy | Bearer access token; httpOnly refresh cookie (member) |
| Flutter app | Directly, `https://api.theartistry360.com/api/v1` | Bearer access token; refresh token in the response body, kept in secure storage (`16-mobile-app.md`, section 6) |

The routes are identical for all three. Only the way the refresh token travels differs (a cookie for web, the body for mobile), chosen by the `X-Client: web | mobile` header at sign-in.

## 2. Stack

| Need | Choice |
|---|---|
| Runtime | Node LTS, **Express + TypeScript** (MOU 4.1: MERN) |
| Database | MongoDB with Mongoose; daily backups |
| Cache and jobs | Redis: rate limits, BullMQ jobs (reminders, emails, webhooks retries), the Socket.IO adapter |
| Validation | zod on every request body, query and param |
| Logs and errors | pino with a `requestId` on every line (returned in error envelopes); Sentry |
| Realtime | Socket.IO |
| Push | Firebase Cloud Messaging via `firebase-admin` |
| Hosting | DigitalOcean (MOU 4.3): the API, managed MongoDB and managed Redis; staging and production |

## 3. Modular monolith

One deployable, split by domain. Structure it like `belioras-backend`:

```
src/
├── app.ts · server.ts          Express app, Socket.IO, graceful shutdown
├── config/                     env (validated with zod), constants
├── lib/                        db, redis, logger, errors (ApiError → envelope), auth guards, rate limit
└── modules/<domain>/           <domain>.routes · controller · service · repository · schema (zod)
```

The modules are the frontend's `API_NAMESPACES` (`auth`, `content`, `gallery`, `talent`, `voting`, `organisers`, `payments`, `enquiries`, `media`, `analytics`) plus `streaming`, `academy`, `account`, `comments`, `notifications` and `app`. A module talks to another only through its service, never its models. Splitting one into its own service later becomes a move rather than a rewrite; do it only if load demands it.

## 4. One contract, generated

- zod schemas are the source of truth, published as an **OpenAPI spec** (`@asteasolutions/zod-to-openapi`) at `/api/v1/openapi.json`.
- The spec generates:
  - the TypeScript types for both web repos, replacing the hand-kept `services/types.ts` pair;
  - the Dart API models for the app (`json_serializable`, in `lib/data/model/`).
- A field changes once and all three clients see it at compile time.

## 5. Accounts, realms and sessions

- **Realms:**
  - `member`: viewers, voters, students;
  - `admin`: Studio staff, with roles, 2FA and a stricter rate limit on `auth/studio/login`.
  - The access JWT (15 minutes) carries `aud` = realm and `client` = web or mobile. An admin route rejects a member token even when its signature is valid.
- **Sessions:**
  - A `sessions` collection holds one row per signed-in device (platform, device name, created, last seen) and the refresh token, stored hashed.
  - Every refresh rotates the token. Reusing an old one means it was stolen, so the whole session family is revoked.
  - This powers Account › Security › **Sign out of all devices**, and a devices list later.
- **Sign-in methods:**
  - email and password (argon2id);
  - Google, two ways: the stream site uses the server-side redirect flow (`auth/member/google`, with PKCE and state), while the app and the vote prompt send a Google ID token to `auth/google`, checked against the web, Android and iOS client IDs;
  - **Apple** (`auth/apple`, new, for iOS);
  - phone OTP: for voting, and as a full sign-in in the app (`auth/otp/*`);
  - One member can link several methods (`auth/me/providers/*`); the last one can never be removed.
- **Devices:** `GET auth/sessions` lists the sessions above (name, kind, last active, place, and which is this device), and one can be signed out from Account › Devices on either platform.
- **Password reset:** the same answer whether or not the email exists; single-use tokens valid for 30 minutes; a reset revokes every session.

## 6. Payments and access

Two ways to pay, **one set of entitlements**: a plan or film bought either way works on every platform.

| | Website (stream site, voting) | Mobile app |
|---|---|---|
| Who takes the money | **PesaPal** (MTN MoMo, Airtel Money, cards) | **Apple** (App Store) and **Google** (Google Play). Store rules require it for digital content (App Store 3.1.1) |
| Starting a purchase | `POST payments/orders` → PesaPal redirect | The store's own sheet, from products listed by `GET payments/catalog` |
| What grants access | **Only** the IPN webhook, `POST payments/pesapal/ipn` | **Only** the server's check with the store: `POST payments/apple/verify` or `payments/google/verify`, then the store webhooks (`payments/apple/notifications`, `payments/google/rtdn`) for renewals, refunds and cancellations |
| Cancelling a plan | In Account (`POST payments/subscription/cancel`, `/resume`) | In the store's subscriptions; the API answers `409` to cancel a store plan |
| Refunds | We refund (`15-legal.md`, Refunds) | Apple or Google decide; their webhook revokes access |

- **Entitlements:**
  - A plan until a date, with its `source` (`web`, `app_store` or `google_play`), so clients know where it's managed.
  - A rented film, with its 48-hour window starting at first play.
  - `GET auth/me` returns them, so every client shows the same access.
- **Prices:**
  - The Studio sets each plan's and film's price in UGX. The server keeps a matching product in each store, through the App Store Connect API and the Google Play Developer API, at the nearest store price point.
  - Films are sold through a few price-point "rental" products, mapped to the chosen film by `titleId` at verification (check this against Apple's and Google's current rules before building).
  - `GET payments/catalog` lists what's for sale and the store product id for each item.
- **History:** `GET payments/history` merges every source into one list for Account › Membership.

## 7. Playback (new)

`POST streaming/playback { titleId, episodeId?, quality? }`:
1. checks access: free (with ads), subscription, rented, or scheduled and not yet released (`403` with code `locked` when not entitled);
2. starts a rental's 48-hour window on its first play;
3. returns `{ url, expiresAt, captions, intro, adBreaks }`:
   - `url` is a **signed HLS URL** from the video provider, valid for minutes;
   - `quality: "data_saver"` asks for a stream capped near 480p (the app's Data saver setting);
   - `intro` holds `start` and `end` seconds, for Skip intro.

Where to resume comes from the library (`GET library`), not from this call. The web player moves onto this endpoint too, so no client ever holds a permanent video link.

## 8. Realtime and push

- **Socket.IO**, authenticated with the realm's access token (the public namespace needs none):
  - Events are *invalidation messages*, `{ entity: ["site", "titles"], id? }` (web plan, `14-state-management.md` section 7). Clients refetch what they show, and the Flutter app maps them to `ref.invalidate`.
  - Live class chat has one room per class.
- **Push:**
  - The app registers its FCM token with `POST me/devices` and removes it on sign-out (`DELETE me/devices/:pushToken`).
  - Members choose new releases and reminders (`GET/PUT me/notification-preferences`); account and billing messages always go.
  - BullMQ jobs send live class reminders and time changes.
  - Push needs an APNs key from the Apple Developer account and a Firebase project for FCM, even though the server runs on DigitalOcean.
- **Email:** receipts, password reset and email-change links go through a transactional email provider (to choose in Phase 1).

## 9. App config (new)

`GET app/config` is public and cached for a minute. It returns:
- `minVersion` per platform (older apps are asked to update);
- feature flags;
- a maintenance message.

Installed apps stay on old versions for months, so the server has to be able to turn features off, or ask for an update, without a store release.

## 9b. Content for the clients (new)

- `GET content/legal/:doc` serves the legal pages to the app, from the same source as the websites' (`15-legal.md`). The app bundles a copy for offline use.
- `GET content/faq` serves the help answers, edited in the Studio.
- `POST support/reports` takes problem reports from the app (message, app version, phone model).

## 10. Security

- helmet; CORS allowlist for the two web origins (the app sends no origin, and its tokens aren't cookies).
- Rate limits per IP and per account; stricter on sign-in, OTP, password reset, booking requests and comments.
- zod validation everywhere. Comment bodies are stored as plain text with control characters stripped.
- Sensitive account changes (email, password, phone, sign-in methods, delete, sign out everywhere) re-check the password or a code on the server, and email the member afterwards.
- Store purchases grant nothing until the server has verified them with Apple or Google; webhook signatures are verified.
- Audit log for every admin write (who, what, when).
- Uploads go straight from the Studio to the video provider (tus). Gigabytes never pass through this server.
- The Data Protection and Privacy Act, 2019:
  - register with the PDPO;
  - notify breaches;
  - retention as set out in the Privacy Policy;
  - account deletion.
  - See `15-legal.md`.

## 11. Order of build

Each step switches the matching web services from mock to HTTP, one service at a time (`12-backend-integration.md`), and unblocks an app phase (`16-mobile-app.md`, section 11).

| # | API step | Unblocks |
|---|---|---|
| 1 | Skeleton, config, logging, errors, OpenAPI; auth and sessions (email, Google, Apple), `auth/me`, `app/config` | App A1 |
| 2 | Catalogue (titles, series, types, categories, stream-site settings) and playback | App A1–A2, stream site |
| 3 | Library: progress, My List, ratings, comments, viewing activity | App A2 |
| 4 | PesaPal orders, IPN and entitlements; account (profile, email and phone by code, password, sign-in methods, devices, delete) | Paid web plans; Account on web and app |
| 4b | Store billing: `payments/catalog`, Apple and Google verify, store webhooks, price sync from the Studio; push tokens and notification preferences; legal, FAQ and support reports | In-app payments; app Account |
| 5 | Academy: live classes, ingest, Socket.IO chat, push reminders | App A3 |
| 6 | Studio modules: content, talent and bookings, media uploads, analytics | Studio |
| 7 | Voting: campaigns, OTP free votes, paid votes, organisers | Voting |
