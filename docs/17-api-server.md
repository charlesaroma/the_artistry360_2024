# 17 — The API Server (one Node.js server for everything)

**Rule:** one API serves every client: theartistry360.com with the Studio, stream.theartistry360.com, and the Flutter app. One set of accounts, one catalogue, one set of payments. The contract (`/api/v1`, the `{ data, meta }` and `{ error }` envelope, endpoint paths) is the one in `12-backend-integration.md` and the stream repo's `docs/06-backend-integration.md`. This doc adds what three different clients need.

Status: design (30 Sep 2026). A separate repo, `artistry360-api`, at `api.theartistry360.com`.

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
  - the Dart models for the app (`freezed`).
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
  - phone OTP for voting.
  - One member can link several methods.
- **Password reset:** the same answer whether or not the email exists; single-use tokens valid for 30 minutes; a reset revokes every session.

## 6. Payments and access

- PesaPal, **on the web only** (the app is a reader app, `16-mobile-app.md`, section 2). `POST payments/orders` returns the PesaPal redirect, and **only the IPN webhook** (`POST payments/pesapal/ipn`) marks anything paid.
- A paid order writes an **entitlement**:
  - a plan until a date;
  - a bought film, with its 48-hour window starting at first play.
- `GET auth/me` returns the member and their entitlements, so the website and the app always show the same access.

## 7. Playback (new)

`POST streaming/playback { titleId, episodeId? }`:
1. checks access: free (with ads), subscription, bought, or scheduled not yet released;
2. starts a bought film's 48-hour window on its first play;
3. returns `{ url, expiresAt, ads, resumeAt, intro }`, where `url` is a **signed HLS URL** from the video provider, valid for minutes.

The web player moves onto it too, so no client ever holds a permanent video link.

## 8. Realtime and push

- **Socket.IO**, authenticated with the realm's access token (the public namespace needs none):
  - Events are *invalidation messages*, `{ entity: ["site", "titles"], id? }` (web plan, `14-state-management.md` section 7). Clients refetch what they show, and the Flutter app maps them to `ref.invalidate`.
  - Live class chat has one room per class.
- **Push:** the app registers its FCM token with `POST account/devices` (new). BullMQ jobs send live class reminders and time changes.
- **Email:** receipts, password reset and email-change links go through a transactional email provider (to choose in Phase 1).

## 9. App config (new)

`GET app/config` is public and cached for a minute. It returns:
- `minVersion` per platform (older apps are asked to update);
- feature flags;
- a maintenance message.

Installed apps stay on old versions for months, so the server has to be able to turn features off, or ask for an update, without a store release.

## 10. Security

- helmet; CORS allowlist for the two web origins (the app sends no origin, and its tokens aren't cookies).
- Rate limits per IP and per account; stricter on sign-in, OTP, password reset, booking requests and comments.
- zod validation everywhere. Comment bodies are stored as plain text with control characters stripped.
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
| 4 | PesaPal orders, IPN and entitlements; account (profile, email change, password, delete) | Paid web plans |
| 5 | Academy: live classes, ingest, Socket.IO chat, push reminders | App A3 |
| 6 | Studio modules: content, talent and bookings, media uploads, analytics | Studio |
| 7 | Voting: campaigns, OTP free votes, paid votes, organisers | Voting |
