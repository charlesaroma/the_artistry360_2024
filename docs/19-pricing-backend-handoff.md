# 19. Backend handoff: pay-per-view premiere pricing, billing periods, class photos

For Josh. The frontends are finished and run on mocks; this is exactly what the API has to do so we can switch them to live. The shorter contract entries are in `12-backend-integration.md`; this page is the full list, in the order I would build it.

**Rule for everything below: the server is the only authority on price, stage and rental time.** The pages show prices for display; never trust an amount, a stage or a time sent by a client.

---

## Server status (Josh, 6 November 2026)

Built and checked on the local server; **not on the live server until it is deployed** (add `VITE_PRICING_V2=true` to the Studio's `.env.production` then, not before). `.env.development` already has it.

| Section | Status |
|---|---|
| 1, 2. Stages and titles | Live. `access.ppv` saved and returned; `priceUGX` worked out on every read. Leaving `ppv` out of a PATCH keeps the schedule; `ppv: null` takes it off. |
| 3. Orders | Live. Price and stage locked into the order (`amountUGX`, new `ppvStage`). `409 price_changed` `{ stage, priceUGX, totalUGX }` when `expectedPriceUGX` is stale; the stream site's buy dialog now sends it. New: `409 included_in_plan` when a subscriber tries to buy a film their plan already covers. |
| 4. Rentals and playback | Live. 24 hours from payment; plays before `premiereAt`; `403 locked` with `{ reason, stage, priceUGX, nextChangeAt }`; the play link never outlives the rental. `started` is gone from `rentals`. Rentals bought before this keep their old window. `GET payments/catalog` does not exist, so `rentalHours` isn't served; it's 24 in code (`RENTAL_HOURS`). |
| 5. Billing periods and plans | Live, as specified. Plans also return `period` in the Studio list. A plan with active subscribers is archived (`active: false`) on delete. |
| Monthly package | **Confirmed by the client:** subscribers watch ppv films at the standard stage; early access and premiere stay paid. Server (`services/streaming/pricing.mjs`) and the stream site's `accessFor` have it. **The app does not yet** (`check_access.dart`). |
| 6. Defaults | Not built (optional); still in the browser. |
| 7. App store products | Not built: the app buys on the website for now. |
| 8. Class photos | Live; the Studio list is `GET content/studio/class-years`. `classYearsApi.ts` and the Classes page are wired to it. |
| 9. Audit log | Title price, plan and billing period changes are recorded (`AuditEntry`: who, when, before, after). No Studio screen reads them yet. |

---

## 0. How we switch over (nothing breaks while you build)

- **Stream site and app:** read `access.ppv` when it is there; a title without it keeps its flat `access.priceUGX`. So you can ship titles first, with no client change.
- **Studio:** shows the new screens and sends the new fields only when the Studio is built with `VITE_PRICING_V2=true`. Until then it sends exactly what it sends today, so the live Studio keeps working.
- We turn the flag on, one endpoint at a time, as you confirm each one. Please tell us when each section below is live.

---

## 1. The price stages (the core idea)

A pay-per-view (`ppv`) title has a schedule. Three stages:

| Stage | When | Default price |
|---|---|---|
| `early` (early access) | `now < premiereAt` | UGX 100,000 |
| `premiere` | `premiereAt <= now < premiereAt + premiereDays` | UGX 50,000 |
| `standard` | `now >= premiereAt + premiereDays` | UGX 1,000 |

- Boundaries: a stage starts at its first instant (`now == premiereAt` is already `premiere`).
- `premiereDays` default 14. Every price and `premiereDays` can differ per title.
- **Every purchase can be watched for 24 hours from payment** (section 4).
- Early access means: the trailer is free for everyone, the full film can be bought and watched **before** the premiere date.

Reference implementations, which you can mirror and test against:
- Studio: `src/utils/streaming.js` → `ppvStage`
- Stream site: `src/utils/access.js` → `ppvStage`
- App: `lib/domain/models/film_pricing.dart` → `stageAt`

---

## 2. Titles (`streaming/titles*`)

### Shape

```jsonc
"access": {
  "tier": "ppv",                 // free | subscription | ppv
  "priceUGX": 100000,            // SERVER-FILLED: the price right now (see below)
  "ppv": {                       // only for tier ppv, optional
    "premiereAt": "2026-12-12T18:00:00.000Z",   // ISO, UTC
    "earlyUGX": 100000,
    "premiereUGX": 50000,
    "standardUGX": 1000,
    "premiereDays": 14
  }
}
```

### Rules

1. Accept `access.ppv` on `POST streaming/titles` and `PATCH streaming/titles/:id`; return it on reads (public and Studio).
2. Validate when `tier == "ppv"` and `ppv` is present:
   - `premiereAt` is a valid ISO date-time;
   - `earlyUGX >= premiereUGX >= standardUGX >= 500`;
   - `premiereDays` is an integer from 1 to 90.
3. **Ignore any `priceUGX` the client sends when `ppv` is present.** Compute it from the stage and return it on every read as "the price right now". (The Studio sends its own computed value; it is a hint, not a source.)
4. A `ppv` title **without** `ppv` keeps today's behaviour: the flat `priceUGX` (>= 500). Existing titles need no migration.
5. For tiers other than `ppv`, drop `ppv` and set `priceUGX` to 0.
6. **`premiereAt` is not `releaseAt`.** `releaseAt` still hides a title until it is live. An early-access film must be `published` (visible) while `premiereAt` is in the future. The Studio warns when a ppv title is not published.
7. Public reads must never leak anything unpublished. Early access does not change the visibility rule (`published`, video `ready`).

---

## 3. Orders (`POST payments/orders`)

Request (unchanged): `{ kind: "ppv", titleId }` (and `{ kind: "subscription", planId }`).

For `ppv`:

1. Compute the stage and price **at order creation**, from the title's schedule. Ignore any amount from the client.
2. **Lock that price into the order.** The customer pays what they were shown when the order was created, even if the stage changes while PesaPal is open. Grant the rental from the order's locked price on payment, not by recomputing at payment time.
3. Charges work as today (`GET payments/charges`): `amountUGX` (the price, what revenue counts), `chargesUGX`, `totalUGX`. At the 1,000 stage the total is about UGX 1,090.
4. Errors:
   - `409 already_rented`: they already hold an active rental of that film (unchanged).
   - `409 not_for_sale`: not a ppv title, or not purchasable (unchanged).
   - **`409 price_changed`** (new): only if the stage changes between the page loading and the order being created and the client sent the price it was showing (`expectedPriceUGX`, optional field). Body: `{ stage, priceUGX, totalUGX }` so the page can show the new price. If the client sends no expected price, just use the current stage's price.
5. Store the order's `stage` and `priceUGX` (revenue reports will want to split early, premiere and standard).

---

## 4. Rentals and playback

**The rental is 24 hours from payment** (this replaces "24 hours from first play, 30 days to start" in `12-backend-integration.md`; the old notes also said 48 in one place, ignore that).

1. On confirmed payment: `expiresAt = paidAt + 24 h`. Put the hours in config (`films.rentalHours`, default 24) rather than in code; `GET payments/catalog` already returns it.
2. `GET library/access` returns `rentals: [{ titleId, expiresAt }]`. Expired rentals drop out. (The old `started` field is no longer needed.)
3. `POST streaming/playback { titleId, episodeId?, quality? }`:
   - **Allowed for a buyer with an active rental, even before `premiereAt`.** This is what makes early access work.
   - No active rental and not free/subscribed: `403 locked` with details `{ reason: "rent", stage, priceUGX, nextChangeAt }` (`nextChangeAt` is the next stage boundary, or null at `standard`). Signed out: `401`.
   - The signed URL must not outlive `expiresAt`.
4. **The trailer is always open** (no access check).
5. After a rental expires the member may rent again (no `already_rented`).

---

## 5. Billing periods (new) and plans

The client wants to edit every plan **and** the billing options (Weekly, Monthly, Every 3 months, Yearly, or any new one).

### Endpoints (Studio, Finance role)

| Call | Notes |
|---|---|
| `GET streaming/billing-periods` | `[{ id, name, days, active }]` |
| `POST streaming/billing-periods` | `{ name, days (1 to 366), active }`; names unique, case-insensitive |
| `PATCH streaming/billing-periods/:id` | `{ name?, days?, active? }` |
| `DELETE streaming/billing-periods/:id` | `409 in_use` if any plan uses it. Switch it off instead |

Seed: `week` 7, `month` 30, `quarter` 91, `year` 365 (these ids are what existing plans already use, so no plan data changes).

### Plans

- `plan.interval` stays a string but is now **a billing period id** (it was a fixed `month|quarter|year` enum; accept any existing id).
- The public `GET streaming/plans` embeds `period: { name, days }` on each plan, so a new period shows correctly everywhere (the app needs it).
- All plan fields are editable at any time (name, price, period, benefits, active, highlight).
- A price or period change applies to **new payments only**. Members already subscribed keep the days they paid for.
- Deleting a plan with active subscribers: archive it (hide from sale), do not hard-delete.
- On a subscription order, set the subscription's length from the period's `days` **at order time** and store it on the subscription, so later edits to the period do not shorten or extend existing members.
- Reminder emails (3 days before the end) keep working off the stored end date.

### The monthly package

UGX 20,000 a month, "all movies". **Open question for the client** (we assumed): a subscription unlocks titles whose stage is `standard`; films in `early` or `premiere` stay pay-per-film even for subscribers, so premiere sales are protected. **Today neither the sites nor the app unlock `ppv` titles for subscribers** (only `subscription`-tier titles). When the client confirms, it is one line in `accessFor` on each frontend and the same rule in `POST streaming/playback`. Please do not build it until we confirm.

---

## 6. Pay-per-view defaults (optional)

The Studio has a "Pay-per-view defaults" panel (early, premiere, standard price and premiere days) that pre-fills a new ppv title. Today it is kept in the browser. When convenient, add it to the Studio settings:

`GET/PATCH streaming/settings` → `ppvDefaults: { earlyUGX, premiereUGX, standardUGX, premiereDays }` (same validation as section 2). Not needed for go-live.

---

## 7. Mobile app (Apple and Google billing)

The app sells films through the stores, so prices are store products.

1. **We (or the client) create three consumable products shared by every film:** `film_100000`, `film_50000`, `film_1000` (Apple: `com.theartistry360.stream.film.100000` / `.50000` / `.1000`). Not one product per film.
2. `GET payments/catalog` → for a film with a schedule:
   ```jsonc
   "films": { "rentalHours": 24, "offers": [{
     "titleId": "ttl_004",
     "premiereAt": "2026-12-12T18:00:00Z", "premiereDays": 14,
     "stages": {
       "early":    { "priceUGX": 100000, "store": { "apple": "com.theartistry360.stream.film.100000", "google": "film_100000" } },
       "premiere": { "priceUGX": 50000,  "store": { "apple": "...film.50000",  "google": "film_50000" } },
       "standard": { "priceUGX": 1000,   "store": { "apple": "...film.1000",   "google": "film_1000" } }
     }
   }]}
   ```
   A film without a schedule keeps `{ titleId, priceUGX, store }`. Plans also carry `period: { name, days }`.
3. `POST payments/apple/verify` and `POST payments/google/verify` already receive `productId` and `titleId`. Verify the receipt, then grant `expiresAt = paidAt + 24 h`.
4. **If the product bought does not match the film's stage at that moment** (the stage changed while the store sheet was open), **still grant the rental**: the store has already charged the customer. Record the mismatch for review, never refuse.
5. Store prices differ from the website (price tiers, the stores' commission, MOU 9.1). Revenue should record the store's amount, not UGX from the catalog.

---

## 8. Class year photos (new, small)

The Studio has Website > Class Photos; the Classes page shows them. Runs on mocks until this exists.

| Call | Notes |
|---|---|
| `GET content/class-years` (public) | Visible only, oldest first: `[{ id, year, linkText, image }]` |
| `GET content/class-years` (Studio) | All, with `status` |
| `POST content/class-years` | `{ year ("2025", 4 digits, unique), linkText, image, status: "Visible" \| "Hidden" }` |
| `PATCH content/class-years/:id`, `DELETE content/class-years/:id` | |

Content Manager role. `image` is the same photo URL/upload path as the gallery photos use.

---

## 9. Security and permissions

- Never trust a client amount, stage, expiry or `priceUGX` on a ppv title.
- Titles and class photos: Content Manager. Plans, billing periods, defaults, revenue: Finance (Super Admin always).
- Lock the order price at creation (section 3); never let a later price edit change an order already created.
- Audit-log price and plan edits (who, when, before, after): the client edits money-affecting data and will ask who changed what.
- Rate-limit order creation as for the other payment calls.

---

## 10. Test checklist

Stages and money
- [ ] `now` one millisecond before `premiereAt` is `early`; at `premiereAt` is `premiere`; at `premiereAt + premiereDays` is `standard`.
- [ ] A client-sent `priceUGX` on a ppv title with a schedule is ignored.
- [ ] Order created in `premiere` and paid after the stage flips to `standard` is granted at the premiere price.
- [ ] `409 price_changed` when the expected price is stale.
- [ ] Charges at UGX 1,000, 50,000 and 100,000 match `GET payments/charges`.

Rentals
- [ ] A buyer can play an early-access film before `premiereAt`; a non-buyer gets `403 locked` with `{ reason, stage, priceUGX, nextChangeAt }`.
- [ ] Access ends exactly 24 hours after payment; the signed URL does not outlive it.
- [ ] After expiry the film can be rented again; before it, `409 already_rented`.

Billing periods and plans
- [ ] Add a "Fortnightly 14" period; a plan on it shows up on the stream site and the app with the right label.
- [ ] Changing a plan's price or period does not change an existing subscriber's end date.
- [ ] Deleting a period in use gives `409 in_use`; switching it off hides it from the plan form.
- [ ] Existing plans (`month`, `quarter`, `year`) work unchanged.

Safety
- [ ] An unpublished early-access film is not visible publicly.
- [ ] A Content Manager cannot edit plans or billing periods; Finance can.
- [ ] Price and plan edits appear in the audit log.

Class photos
- [ ] A duplicate year is rejected; a hidden photo is not in the public list; order is oldest first.

---

## What stays with us (frontends)

Studio, stream site and app screens, the shared stage rule, the contract docs, switching `VITE_PRICING_V2` on, and the store-product setup request to the client. Questions on any of this: message us; we will answer in this file so there is one source.
