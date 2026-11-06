# 19. Backend handoff: pay-per-view fee and premiere, billing periods, class photos

For Josh. The frontends run on mocks; this is exactly what the API has to do so we can switch them to live. The shorter contract entries are in `12-backend-integration.md`; this page is the full list, in the order I would build it.

> **Updated after the client's explanation (this replaces the earlier three-stage design).** There are **no automatic price stages**. A pay-per-view film has **one fee that the client edits whenever they like** (100,000 for a premiere, 150,000 for a school with rich parents, 50,000 two weeks later, 1,000 eventually). Nothing changes by date. The premiere date is only an announcement. If you started on `access.ppv { earlyUGX, premiereUGX, standardUGX, premiereDays }`, drop it: the server work is now much smaller.

**Rule for everything below: the server is the only authority on price and rental time.** The pages show prices for display; never trust an amount sent by a client.

---

## 0. How we switch over (nothing breaks while you build)

- **Stream site and app:** read `access.premiereAt` and `access.ticketUrl` when they are there; a title without them behaves exactly as today. So you can ship titles first with no client change.
- **Studio:** shows the premiere date and ticket link inputs (and the billing-periods screen) only when built with `VITE_PRICING_V2=true`. The fee box already works today. Until the flag is on the Studio sends exactly what it sends now.
- We turn the flag on as you confirm each section. Please tell us when each is live.

---

## 1. The idea in one paragraph

A pay-per-view (`ppv`) film has a **fee** (`priceUGX`). Anyone can watch it, **before or after its premiere**, by paying that fee: the trailer is free, the full film costs the fee, and a purchase can be watched for **24 hours from payment**. The client changes the fee in the Studio whenever they want (after the premiere has passed, when many people have already watched, etc.). The film's page may also show **"Premiering on <date>"** with a **Buy a ticket** link (an outside page) and a **Watch now · UGX <fee>** button for people who don't want to wait. That is all there is to it.

---

## 2. Titles (`streaming/titles*`)

### Shape

```jsonc
"access": {
  "tier": "ppv",                              // free | subscription | ppv
  "priceUGX": 100000,                         // the fee right now; the client edits it any time (ppv >= 500)
  "premiereAt": "2026-12-12T18:00:00.000Z",   // optional, ISO UTC, or null
  "ticketUrl": "https://tickets.example.com/kings-and-queens"   // optional, or null
}
```

### Rules

1. Accept and return `premiereAt` and `ticketUrl` on `POST streaming/titles` and `PATCH streaming/titles/:id` (public and Studio reads). Both optional and nullable; a title without them is exactly as it is today. **No migration.**
2. Validate:
   - `premiereAt`: a valid ISO date-time or null. Any date (past or future) is accepted.
   - `ticketUrl`: null, or a string that parses as a URL with **`https:` only** (reject `http:`, `javascript:`, `data:`), at most 500 characters.
   - `priceUGX`: integer >= 500 when `tier == "ppv"` (unchanged).
3. For tiers other than `ppv`, ignore both fields and keep `priceUGX` at 0.
4. **`premiereAt` is not `releaseAt`.** `releaseAt` still hides a title until it is live. Selling before the premiere needs the film to be `published` (visible) with a ready video; `premiereAt` is just a date to show. The Studio warns when a ppv film with a future premiere is not published.
5. Public reads never leak anything unpublished. Nothing about visibility changes.
6. `priceUGX` is a normal editable field: a `PATCH` changes the fee for new purchases at once. It never changes an order already created (section 3).

---

## 3. Orders (`POST payments/orders`)

Request (unchanged): `{ kind: "ppv", titleId }` (and `{ kind: "subscription", planId }`).

For `ppv`:

1. Take the **title's current `priceUGX` at order creation**. Ignore any amount from the client.
2. **Lock that price into the order.** The customer pays what they were shown when the order was created, even if the client edits the fee while PesaPal is open. Grant the rental from the order, not by re-reading the title at payment time.
3. Charges work as today (`GET payments/charges`): `amountUGX` (the fee, what revenue counts), `chargesUGX`, `totalUGX`.
4. Errors:
   - `409 already_rented`: they already hold an active rental of that film (unchanged).
   - `409 not_for_sale`: not a ppv title, or not purchasable (unchanged).
   - **`409 price_changed`** (new, optional): if the client sends `expectedPriceUGX` and it no longer matches the title's fee. Body: `{ priceUGX, totalUGX }` so the page can show the new price. Without `expectedPriceUGX`, just use the current fee.
5. Store the order's `priceUGX` (revenue reports will want to see what each film sold at, and whether before or after `premiereAt`).

---

## 4. Rentals and playback

**The rental is 24 hours from payment** (this replaces "24 hours from first play, 30 days to start" in `12-backend-integration.md`; the old notes also said 48 in one place, ignore that).

1. On confirmed payment: `expiresAt = paidAt + 24 h`. Put the hours in config (`films.rentalHours`, default 24) rather than in code; `GET payments/catalog` already returns it.
2. `GET library/access` returns `rentals: [{ titleId, expiresAt }]`. Expired rentals drop out. (The old `started` field is no longer needed.)
3. `POST streaming/playback { titleId, episodeId?, quality? }`:
   - **Allowed for a buyer with an active rental, even before `premiereAt`.** There is no premiere check at all: `premiereAt` never blocks a buyer. This is what makes "watch before the premiere" work.
   - No active rental and not free/subscribed: `403 locked` with details `{ reason: "rent", priceUGX }`. Signed out: `401`.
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

### Subscribers and premieres: does a member on a plan pay again?

**Yes.** A pay-per-view film is paid per film by **everyone, subscribers included**, whatever its fee and whether or not it has premiered. A member on a 3-month plan who sees *Kings & Queens* announced pays the film's current fee (say UGX 100,000) to watch it early. The plan does not cover it.

A film joins the plan only when the **client changes its tier to "Subscribers"** in the Studio. That is the client's manual decision, like the fee; there is no automatic "included after N days" and nothing for the server to schedule.

- A title whose tier is `subscription` is included in an active plan (as today) and is never sold per film.
- `POST payments/orders` for a `ppv` title charges the fee whether or not the member has a plan.
- `POST streaming/playback` for a `ppv` title needs an active rental. An active plan alone does not open it.
- A plan that ends while a rental is active does not shorten the rental, and a rental never extends a plan.
- Revenue reports keep plan revenue and per-film revenue apart, so subscribers' per-film spending is visible.

The frontends already behave like this (plans never unlock `ppv` titles), so there is nothing to build on our side for it.

---

## 6. Mobile app (no store billing)

The app does **not** sell films through Apple or Google billing. Tapping pay opens **the website's payment page (PesaPal) inside the app**, so the person doesn't feel they left it (the same approach as the Nyati app). Consequences for the server:

1. Any fee works (150,000 etc.); there are no store price points to match and no store products to create.
2. The app uses the same `POST payments/orders` and PesaPal return as the stream website, with the member realm's token.
3. Plans carry `period: { name, days }` (section 5) so a new billing period shows correctly in the app.
4. The old store endpoints (`POST payments/apple|google/verify`) are not needed for films; keep them only if plans are still sold in the stores.
5. **Check before an App Store or Play Store release:** both stores have rules about steering digital purchases away from their own billing. Please confirm with them that this approach is accepted for this app.

The app screens (premiere banner, ticket link, the web payment page) are a follow-up on our side.

---

## 7. Class year photos (new, small)

The Studio has Website > Class Photos; the Classes page shows them. Runs on mocks until this exists.

| Call | Notes |
|---|---|
| `GET content/class-years` (public) | Visible only, oldest first: `[{ id, year, linkText, image }]` |
| `GET content/class-years` (Studio) | All, with `status` |
| `POST content/class-years` | `{ year ("2025", 4 digits, unique), linkText, image, status: "Visible" \| "Hidden" }` |
| `PATCH content/class-years/:id`, `DELETE content/class-years/:id` | |

Content Manager role. `image` is the same photo URL/upload path as the gallery photos use.

---

## 8. Security and permissions

- Never trust a client amount or expiry. The price of an order is the title's fee read on the server at creation.
- Titles and class photos: Content Manager. Plans, billing periods, revenue: Finance (Super Admin always).
- Lock the order price at creation (section 3); never let a later fee edit change an order already created. Audit-log fee edits too.
- Audit-log price and plan edits (who, when, before, after): the client edits money-affecting data and will ask who changed what.
- Rate-limit order creation as for the other payment calls.

---

## 9. Test checklist

Fee and money
- [ ] A `PATCH` of `access.priceUGX` changes the price for new orders at once.
- [ ] An order created at 100,000 and paid after the fee is edited to 50,000 is granted at 100,000.
- [ ] `409 price_changed` when `expectedPriceUGX` is stale; without it the current fee is used.
- [ ] A client-sent amount on `POST payments/orders` is ignored.
- [ ] Charges at UGX 1,000, 50,000, 100,000 and 150,000 match `GET payments/charges`.

Premiere and ticket link
- [ ] `premiereAt` and `ticketUrl` save, read back and clear (set to null).
- [ ] `ticketUrl` rejects `http://`, `javascript:` and `data:` addresses and anything over 500 characters.
- [ ] A title with neither field is unchanged.

Subscribers
- [ ] A member with an active plan is charged the fee for a `ppv` film (before and after the premiere).
- [ ] A plan alone does not open a `ppv` film in `POST streaming/playback`; an active rental does.
- [ ] Changing a film's tier to Subscribers makes the plan cover it.
- [ ] A plan expiring does not shorten a running rental.

Rentals
- [ ] A buyer can play a film **before** `premiereAt`; a non-buyer gets `403 locked` with `{ reason: "rent", priceUGX }`.
- [ ] Access ends exactly 24 hours after payment; the signed URL does not outlive it.
- [ ] After expiry the film can be rented again; before it, `409 already_rented`.

Billing periods and plans
- [ ] Add a "Fortnightly 14" period; a plan on it shows up on the stream site and the app with the right label.
- [ ] Changing a plan's price or period does not change an existing subscriber's end date.
- [ ] Deleting a period in use gives `409 in_use`; switching it off hides it from the plan form.
- [ ] Existing plans (`month`, `quarter`, `year`) work unchanged.

Safety
- [ ] An unpublished film with a future premiere is not visible publicly.
- [ ] A Content Manager cannot edit plans or billing periods; Finance can.
- [ ] Price and plan edits appear in the audit log.

Class photos
- [ ] A duplicate year is rejected; a hidden photo is not in the public list; order is oldest first.

---

## What stays with us (frontends)

Studio, stream site and app screens, the contract docs and switching `VITE_PRICING_V2` on. Questions on any of this: message us; we will answer in this file so there is one source.
