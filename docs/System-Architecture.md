# The Artistry360 — System Architecture

```
                      ┌────────────────────────────────────────┐
 visitors / voters ──▶│ theartistry360.com   (this repo, Netlify)│── /studio ──▶ Studio staff
                      │ React SPA, lazy chunks                  │
                      └──────────────┬─────────────────────────┘
                                     │ https://api.theartistry360.com/api/* (same site)
 members ──▶ stream.theartistry360.com (web) ─┐
 members ──▶ Flutter app (Android / iOS) ─────┼──▶ api.theartistry360.com  (Node + Express + TypeScript, DigitalOcean)
                                              │        │            │             │
                                              │ MongoDB + Redis  PesaPal       Video provider
                                              │   (+ daily     (orders +      (Cloudflare Stream /
                                              │    backups)     IPN)           Mux / Bunny: tus upload,
                                              │                                HLS, live RTMP, webhooks)
                                              ├──▶ Google IMA / AdMob (free tier ads, Client's accounts)
                                              └──▶ Firebase Cloud Messaging (app push reminders)
```

## Decisions

| Area | Choice | Why |
|---|---|---|
| Web stack | MERN (MOU 4.1) | One language across web and API; shared with the Flutter app's API |
| Studio hosting | Same build as the site, at `/studio` | One deploy; `studio.theartistry360.com` can point at it through a Netlify domain alias |
| Frontend data | React Query over services over `api/` | Mocks swap for HTTP one service at a time |
| Auth | Two realms (member, staff); bearer access + httpOnly refresh cookie per realm | A staff session never rides on a member request |
| Video | Direct browser → provider uploads (tus), provider webhooks, signed HLS | Gigabyte files never touch our server; provider handles encoding and CDN |
| Payments | PesaPal, confirmed server-side by IPN | MoMo, Airtel, cards in Uganda; the browser never marks anything paid |
| Hosting | Netlify (web), DigitalOcean (API + DB) (MOU 4.3) | Final providers agreed in Phase 1 |
| One API | A single Node server for the main site, the Studio, the stream site and the app (`17-api-server.md`) | One set of accounts, catalogue and payments; web gets its refresh token as a cookie, the app in the body |
| Shared contract | zod schemas → OpenAPI → generated TS (web) and Dart (app) types | A field changes once and every client sees it |
| Mobile payments | Reader app: members pay on the web only (PesaPal); the app signs in and plays (Client decision, 30 Sep 2026) | No 15–30% store commission, one payment system (`16-mobile-app.md`) |
| Mobile state | Flutter + Riverpod 3 | TanStack Query has no official Flutter version; Riverpod covers the same ideas (`16-mobile-app.md`, section 5) |

## Running costs (paid by the Client, MOU 9.1)

- Domain renewal. theartistry360.com passed its renewal date on 13 July 2026 and must be restored before Phase 2 go-live (MOU 8.4).
- Hosting and database.
- Video storage, encoding and bandwidth.
- PesaPal fees, SMS/OTP, transactional email.
- Apple Developer Program (USD 99 per year) and Google Play Console (USD 25 one-off).
- Store commission on in-app subscriptions where Apple or Google require their billing.

The Developer gives an estimate in Phase 1 (MOU 9.2).
