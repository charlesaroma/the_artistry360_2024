# 20. Backend handoff: ticketing

For Josh. The Studio and the main website screens for tickets are built and run on mocks (demo mode). This is exactly what the API has to do so we can switch them to live. Same rule as the other modules: **the server is the only authority on price, seats and tickets**. The pages show prices for display; never trust an amount, a seat count or a ticket status sent by a client.

---

## Server status (Josh, 9 November 2026)

Built to this page and checked against the local database (13 checks, matching section 8); **not on the live server until it is deployed** (pull, `npx prisma db push`, build, restart).

| Section | Status |
|---|---|
| 2, 3. Events, public reads | Live. The Studio list is **`GET tickets/studio/events`** (one constant, `routes.ticketStudioEvents`, already switched); everything else is at the paths above. |
| 3, 4. Buying | Live through `POST payments/orders` `{ kind: "ticket", … }`, priced from the stored types. Free orders skip PesaPal and answer `{ reference, amountUGX: 0, tickets }`; one email gets at most an order's worth of free tickets per event (`409 free_limit`). `GET payments/orders/:reference` returns `tickets` once paid. |
| **Phone** | **Checked (7 to 20 characters) but not kept**: the client keeps no payer phone numbers. `phone` is always `""` in the sales list. |
| 9. Holds | Live. Seats are taken when the order is made and held 10 minutes; a job every minute lets expired holds go. A payment confirmed after its hold expired takes the seats again if they're free, else the order fails (`statusNote: seats_gone`) and Finance gets a "refund it" notification (bell, and email if chosen). |
| 5. Door | Live: check-in, guest list (no email, phone or answers), offline sync (times clamped between the event's creation and now). Rate-limited per Studio user; answers are `Cache-Control: no-store`. |
| 6, 10. Email | Live once Zoho is set: codes, types, order reference and total, escaped, with **a PDF attached** (one phone-sized page per ticket: event, date, venue, type and perk, the QR holding only the code, the code in large type; then a receipt page). If the PDF fails the email still goes. |
| 10. Resend | Live: **`POST tickets/sales/:code/resend`** (Content Manager, Super Admin) emails that ticket's whole order again (every ticket not void) to its address, or to `{ to }`, a corrected address that replaces it on the whole order (audit-logged as `ticket-email-change`) → `{ sent, to }`; `409 no_email`, `409 mail_off`, `502 send_failed`. Rate-limited, audit-logged. The Studio's sales list has the button (the envelope beside Void), which opens a dialog showing the last send. Every tickets email (purchase, free, complimentary, resend) is recorded on the order's tickets: each sale carries `emailStatus` (`sending` · `sent` · `failed`, null before this was recorded), `emailedAt` and `emailError`; "sent" means ZeptoMail took it, not that it reached the inbox. |
| 7. Audit | Event edits (status, prices, seats), deletions, complimentary tickets, voids, every check-in and every guest list download. |
| Revenue | Ticket payments carry the usual charges: they count towards the maintenance balance and show as "Tickets" in System maintenance's monthly chart. The Studio overview's revenue chart has a "Tickets" series (the price, not the charges), and paid or free orders show as "Tickets sold" in its activity. |

**12 November 2026** (checked against the local database, 24 checks; **turn each switch on only once it is deployed**):

| Section | Status |
|---|---|
| 12. `ticketEventId` | Built. Accepted on `POST`/`PATCH content/news` (`null` clears it), returned by `GET content/news`. The ticket must exist (`422`, field `ticketEventId`); one article per ticket (`409 ticket_linked` if another article has it, so keep clearing the old one first). Stored `null` for any category but `Event`. Public `content/events` returns it only while the ticket exists and is not a Draft. A link to a ticket deleted later is dropped the next time the post is saved. Switch: `VITE_EVENT_TICKET_LINK=true` |
| 12. `paymentUrl` | Built, same rules: `https://` only (up to 500 characters), `""` or `null` clears it, `null` unless `Event`, returned by `content/news` and the public `content/events`. Switch: `VITE_EVENT_PAYMENT_LINK=true` |
| 12. Images | Built. An uploaded news/event image goes to Spaces and the article keeps the CDN link; a replaced or deleted post's file is deleted. Existing posts (and any old ticket posters) are moved by `yarn images:move` after the deploy. |
| 14B. `endsAt` | Built. Accepted on `POST`/`PATCH tickets/events` (`null` clears it), returned by the Studio and public reads; `422` (field `endsAt`) with no `startsAt` or when not after it, checked against the stored start on a `PATCH`. The ticket email and PDF show the range. Switch: `VITE_TICKET_ENDS_AT=true` |
| 15. `agree` | Built. Questions may be `kind: "agree"` (`options` dropped). At checkout the answer must be `"Yes"` (`422 Please tick: …`); required ones must be ticked. Switch: `VITE_TICKET_AGREE_QUESTIONS=true` |
| 13. Access codes | Built (31 more checks). `restricted` and `accessCodes` on each type, as you send them; a type sent without them keeps what it has, and `restricted: false` removes its unused codes (used ones stay, so sales still show who they were given to). Codes match ignoring case, spaces and dashes, are 4 to 30 letters and numbers, and are unique within the event (`422` otherwise). The Studio list returns each code with `used`; the public types only get `locked: true`, and `fromUGX` skips locked types. **`POST tickets/events/:id/unlock { typeId, code }`** → `{ remaining }`, the one `422 bad_code` for every failure. Orders re-check each restricted item's `accessCode` (`422 bad_code`, all or nothing); uses are taken with the seat hold and given back when it lapses or a ticket is voided (a payment arriving after its code was used up fails as `code_gone`, for Finance to refund). Refused codes are counted per IP across unlock and orders: after 10 in 10 minutes both answer `429` for that IP. Each ticket, the sales list and the check-in result's ticket carry `accessCode` (as the Studio wrote it). A used code can't be removed, moved to another option or rewritten (`409 code_in_use`), and `maxUses` can't go below `used`; codes are in the event's audit entries and every use is logged (`ticket-code-use`). Switch: `VITE_TICKET_ACCESS_CODES=true` |

---

## 1. What it is

The client posts **a ticket** in the Studio (Website > Tickets): an image, what it is for, an optional date and venue, and one or more **ticket types** (Regular, VIP…) each with a price and a number of seats. People buy on the main website (`/tickets`, `/tickets/:id`) **without an account**, paying through PesaPal. Each ticket gets a **code** (`TKT-XXXXXXXX`) shown with a QR code and emailed to the buyer. Staff see who bought (and export it) and **check people in at the door** by scanning the code.

Beyond paid tickets it covers **free tickets**, **complimentary tickets** staff issue to guests, **early-bird windows**, **questions asked at checkout**, and a door that **keeps working offline**.

It is not tied to a film. The stream site's premiere banner just has a "Buy a ticket" link (`access.ticketUrl`); the Studio fills it with the ticket page's address.

---

## 2. Data

```jsonc
// Studio shape (what the Studio edits and lists)
TicketEvent {
  "id": "tkt_evt_premiere",
  "title": "Kings & Queens: Premiere Night",
  "description": "What the ticket is for...",         // up to 3,000 chars
  "image": "https://...",                              // https link (the Studio uploads it like the gallery's photos)
  "startsAt": "2026-12-12T17:00:00.000Z" | null,
  "venue": "Kampala..." | "",
  "status": "Draft" | "On sale" | "Closed",
  "types": [{
    "id": "tt_regular", "name": "Regular", "priceUGX": 30000, "seats": 120, "sold": 3,   // sold: server-filled
    "perk": "Open seating" | "",                       // what it includes, up to 160 chars, optional
    "onSaleFrom": "2026-11-20T00:00:00.000Z" | null,   // sales window: optional early-bird / late-release
    "onSaleUntil": "..." | null
  }],
  "organizer": "" | "A partner's name",             // empty = The Artistry360; shown on the page, tickets and receipt
  "category": "Film and premiere",                  // from a fixed list (below) or "Other"; a label on the cards
  "maxPerOrder": 10,                                // 1 to 20 tickets in one order; empty = 10
  "terms": "" | "Refunds, age limits...",           // up to 1,000 chars; empty = the standard terms
  "questions": [                                    // up to 8, asked once per order
    { "id": "q_a1b2c3", "label": "Name for the certificate", "kind": "text", "required": true },
    { "id": "q_d4e5f6", "label": "How did you hear about us?", "kind": "choice", "options": ["Social media", "A friend", "Radio or TV", "Other"], "required": false }
  ]
}

// Public shape (what the website gets): seats left instead of capacity, no drafts
PublicTicketEvent {
  "id", "title", "description", "image", "startsAt", "venue",
  "status": "On sale" | "Closed",
  "types": [{ "id", "name", "priceUGX", "perk", "seatsLeft": 117, "soldOut": false,
              "window": "open" | "upcoming" | "ended", "onSaleFrom": null, "onSaleUntil": null }],
  "organizer", "category", "maxPerOrder", "terms",
  "questions": [{ "id", "label", "kind", "options", "required" }],
  "soldOut": false,          // every type sold out
  "fromUGX": 30000           // the lowest price a person can buy RIGHT NOW (open and not sold out); 0 = free entry
}

Ticket {
  "code": "TKT-8JRLAW9L", "eventId", "typeId", "typeName",
  "buyerName", "email", "phone", "amountUGX": 30000,
  "paidAt": "...", "orderRef": "TKT-ORD-...",
  "status": "valid" | "used" | "void", "usedAt": null | "...",
  "source": "purchase" | "complimentary",       // complimentary: issued by staff, amountUGX 0
  "note": "Cast guest", "issuedBy": "Joshua K.", // complimentary only; issuedBy from the session, never the body
  "answers": { "q_a1b2c3": "L" }                 // the buyer's answers, keyed by question id
}
```

Validation on create and update (Studio): `title` 1 to 120 chars; `description` 1 to 3,000; `image` an `https:` URL; `venue` up to 200; at least **one** type; type `name` unique within the event, 1 to 80 chars; `priceUGX` an integer 0 to 10,000,000 (0 is a free ticket); `seats` an integer 1 to 100,000 and **never below the number already sold**; a type that has sold tickets cannot be removed. Changing a type's price applies to **new** purchases only. `perk` up to 160 chars. `onSaleUntil` must be after `onSaleFrom`. `category` one of: Film and premiere, Concert and music, Theatre and performance, Workshop and class, Conference and talk, Festival and fair, Sports, Fundraiser, Exhibition, Other. `organizer` up to 80 chars. `maxPerOrder` 1 to 20. `terms` up to 1,000 chars. `questions`: at most 8; `label` 1 to 80 chars; `kind` `text` or `choice`; a `choice` has 2 to 10 unique `options` of at most 40 chars, and its answer must be one of them (`422` otherwise). Answers are plain text, at most 120 chars each, **escaped wherever shown** (the sales list, CSV, email): never rendered as HTML, and prefixed with `'` in the CSV when they start with `= + - @` (spreadsheet formula injection).

---

## 3. Endpoints

### Public (no sign-in)

| Call | Notes |
|---|---|
| `GET tickets/events` | Events with status `On sale`, as `PublicTicketEvent[]`. (`Closed` events are not listed but their page still opens.) |
| `GET tickets/events/:id` | One `PublicTicketEvent`. `Draft` or unknown: `404`. |

### Studio (admin realm)

| Call | Role | Notes |
|---|---|---|
| `GET tickets/events` | any Studio role | With the admin token: **every** event, drafts included, as `TicketEvent[]` with `sold` per type. (Same path as the public list; the token decides. If you prefer a separate path, tell us and we change one constant.) |
| `POST tickets/events` | Content Manager, Super Admin | Create. |
| `PATCH tickets/events/:id` | Content Manager, Super Admin | Update (rules in section 2). |
| `DELETE tickets/events/:id` | Content Manager, Super Admin | `409 has_sales` once any ticket was sold: close it instead. |
| `GET tickets/events/:id/sales` | Content Manager, Finance, Super Admin | `Ticket[]`, newest first. |
| `POST tickets/events/:id/issue` `{ typeId, qty, name, email?, phone?, note }` | Content Manager, Super Admin | **Complimentary tickets** (guest, cast, press). Returns the new `Ticket[]` (`source: "complimentary"`, `amountUGX: 0`, `issuedBy` from the session). Same seat check and `maxPerOrder` limit as a purchase (`409 sold_out`); `name` and `note` required; emails the codes when an email is given. Audit-logged. |
| `PATCH tickets/sales/:code` `{ status: "void" }` | Content Manager, Super Admin | Voids a ticket (refund, lost, duplicate): it fails check-in and **frees the seat**. `409` if it is already `used`. Audit-logged. Voiding a paid ticket does not refund it: that stays a manual PesaPal action. |
| `POST tickets/check-in` `{ code, eventId? }` | **every Studio role** | See section 5. |
| `GET tickets/events/:id/guest-list` | **every Studio role** | The **offline door list**: `[{ code, typeName, buyerName, status: "valid" \| "used" }]` for tickets that are not void. **No email, phone or answers.** Rate-limit it and audit-log every download (who, event, when): it is the most sensitive read a door helper has. |
| `POST tickets/check-in/sync` `{ eventId, checkIns: [{ code, at }] }` | **every Studio role** | Replays check-ins made offline, oldest first. See section 5. |

### Buying: `POST payments/orders` (no sign-in)

Request:
```jsonc
{ "kind": "ticket", "eventId": "tkt_evt_premiere",
  "items": [{ "ticketTypeId": "tt_regular", "qty": 2 }, { "ticketTypeId": "tt_vip", "qty": 1 }],
  "buyer": { "name": "Amina Nakato", "email": "amina@example.com", "phone": "0772123456" } }
```
Answer (same as votes): `{ reference, redirectUrl }` for the PesaPal window.

---

## 4. The order

1. **Price on the server.** Sum `qty * type.priceUGX` from the stored types. Ignore any amount from the client. Charges on top work as today (`GET payments/charges`): `amountUGX` is the ticket price (what revenue counts), plus `chargesUGX`, `totalUGX`.
2. **Free orders.** If the server-computed total is 0, **skip PesaPal**: create the tickets at once and answer `{ reference, tickets: [{ code, typeId, typeName }] }` instead of `{ reference, redirectUrl }` (the page handles both). Same limits, seat check and email. Rate-limit harder: free tickets are the easiest to abuse (cap per email and per IP per event).
3. **Windows and questions.** A type is buyable only while `onSaleFrom <= now < onSaleUntil` (either may be null): otherwise `409 not_open`. Use the **server clock**. Each `required` question needs a non-blank answer (`422`). Store `answers` on every ticket of the order.
4. **Limits:** the event must be `On sale` (`409 not_on_sale`); 1 to the event's **`maxPerOrder`** tickets (default 10) per order in total (`422`); `qty` a positive integer; buyer `name` (2 to 80), valid `email`, `phone` (7 to 20) all required (`422`).
5. **Seats, atomically.** Check and reserve in one step. Not enough left in a type: `409 sold_out` with the type's name in the message (the page shows it). **Hold the seats while PesaPal is open** (suggest 10 minutes; see section 9 for the full hold rules) so two people cannot pay for the last seat; release them if the order fails, is reversed or the hold expires. A failed order must sell nothing.
6. **Rate-limit** order creation per IP, as for votes.
7. **Codes only after payment.** On PesaPal's confirmation (IPN or the status check) create one `Ticket` per seat, each with a **unique, unguessable code**: `TKT-` plus 8 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no look-alikes, so it can be read out at the door), from a cryptographically secure source, with a uniqueness check. Never derive it from the order or a counter.
8. **`GET payments/orders/:reference`** (the payer's own order, existing) answers, once completed, `kind: "ticket"` and `tickets: [{ code, typeId, typeName }]`. The website shows them with QR codes. (`status`: `pending | completed | failed | reversed`, as today.)
9. **PesaPal's callback URL** for ticket orders is `/payment/return/tickets/:eventId` on the main site (the page that finishes the payment inside the PesaPal window or in a tab).
10. **Reversal:** set that order's tickets to `void` and release the seats. A `void` ticket fails check-in.

---

## 5. Check-in (`POST tickets/check-in { code, eventId? }`)

Normalise the code (trim, upper-case). The Studio door sends `eventId` (the event it is checking in for). Answer:
- `{ "result": "valid", "ticket": Ticket }`: the ticket exists, is `valid` and belongs to `eventId` (when sent). **Mark it `used` with `usedAt = now`, atomically**, so two phones scanning at once cannot both get `valid`.
- `{ "result": "used", "ticket": Ticket }`: it was already used (the Studio shows when).
- `{ "result": "wrong_event", "ticket": Ticket, "eventTitle": "..." }`: a real ticket, but for **another** event than `eventId`. **Do not mark it used.**
- `{ "result": "invalid" }`: no such code, or the ticket is `void`.

Rate-limit this per user and per IP (a scanner should never need more than a few calls a second) and write every check-in to the audit log (who, when, which ticket). The Studio check-in page works on a phone at the door, so keep it fast. A `valid` answer must never be cacheable.

### Offline sync (`POST tickets/check-in/sync`)

The door phone can download the guest list (`GET tickets/events/:id/guest-list`) and keep scanning with no signal. Check-ins made offline are queued on the phone with the time they happened (`at`) and replayed in order when the connection returns. For each `{ code, at }`, in order, apply the normal rules for that event and answer `[{ code, result: "valid" | "used" | "invalid" }]`:
- `valid`: it was still `valid`: mark it `used` with `usedAt = at` (the real time, not the sync time), audit-log it.
- `used`: someone else (another phone, or the online door) got that ticket in first. **Keep the earlier check-in**; the Studio tells the helper "N were already used elsewhere" so the sales list can be checked. This is the only way two doors can both let one ticket in, and it is a known, accepted trade-off of offline mode.
- `invalid`: void, unknown or another event's code.

Cap one sync at, say, 2,000 entries; make it idempotent (replaying the same list changes nothing more). Reject an `at` in the future (clamp to now) or older than the event's creation.

---

## 6. Email (needs the mailer)

After codes are created, email the buyer: the event's title, date and venue, the order reference, the total paid, and every ticket's code (and type). A QR image per ticket is a nice extra (the website generates it from the code; if you embed one, encode **only the code string**). If email fails, do not fail the order: keep retrying and let the page show the codes (it does). Optionally add a Studio notification key `ticket-sale`.

---

## 7. Security and permissions

- Never trust a client amount, seat count, ticket status or code; read all of it from the database.
- Buyer name, email and phone are shown **only** in the Studio sales list and the buyer's own order; never in a public read.
- Roles: Content Manager and Super Admin post and edit; Content Manager, Finance and Super Admin see sales; **check-in is open to every Studio role** (a door helper may be a Moderator).
- Audit-log event edits (price, seats, status), deletions and every check-in: who, when, before and after.
- Do not leak how many tickets exist beyond `seatsLeft` on the public shape.
- The guest list holds names and codes only; it sits in the door phone's `localStorage` until it is removed or fully synced. Audit-log downloads. Offline mode trades a little security for reliability: a lost phone exposes one event's codes and first/last names, not contact details.
- Complimentary and void actions are audit-logged with before/after; `issuedBy` always comes from the session.

---

## 8. Test checklist

Posting
- [ ] A draft is hidden from the public list and `404` on its page; `On sale` shows; `Closed` shows its page but is not listed.
- [ ] Seats cannot be set below what is sold; a type with sales cannot be removed; an event with sales cannot be deleted (`409 has_sales`).
- [ ] Changing a type's price does not change an existing order.

Buying
- [ ] The price comes from the server: a client amount is ignored.
- [ ] 11 tickets in one order is refused; a missing email or phone is `422`.
- [ ] Two people buying the last seat at the same time: one succeeds, the other gets `409 sold_out`.
- [ ] A failed or reversed payment releases the seats and issues no codes; a reversal voids tickets already issued.
- [ ] After payment `GET payments/orders/:reference` returns the codes; the email arrives with the same codes.
- [ ] Every code is unique and unguessable (8 random characters from the alphabet above).

Free, complimentary, windows and questions
- [ ] A free order (total 0) skips PesaPal and returns `tickets` directly; one email cannot take more than the per-event cap.
- [ ] A type outside its window is `409 not_open` even if the client sends it; `window` in the public shape matches the server clock.
- [ ] A required question left blank is `422`; answers are escaped in the list, CSV and email, and a formula-looking answer is neutralised in the CSV.
- [ ] `issue` creates `complimentary` tickets with amount 0 and `issuedBy` from the session; over capacity is `409 sold_out`; a Moderator or Finance user gets `403`.
- [ ] Voiding frees the seat and fails check-in; a `used` ticket cannot be voided.

Holds
- [ ] Two buyers on the last seat: one holds it, the other gets `409 sold_out`; the hold frees itself after 10 minutes; a failed or cancelled payment frees it at once.
- [ ] A payment confirmed after its hold expired re-checks seats and either issues or fails and refunds.
- [ ] The same IPN delivered twice issues the tickets once.

Door
- [ ] `wrong_event` is answered for another event's code and does **not** mark it used.
- [ ] `guest-list` contains no email, phone or answers, and works for every Studio role; each download is audit-logged.
- [ ] `check-in/sync`: oldest first; a code already used answers `used` and keeps the earlier time; replaying the same list changes nothing.
- [ ] `valid` then `used` then `used` for the same code (lower-case input works); an unknown code is `invalid`; a `void` ticket is `invalid`.
- [ ] Two simultaneous check-ins of one code: exactly one gets `valid`.
- [ ] Any Studio role can check in; only the allowed roles can see sales or edit events.
- [ ] Every check-in and event edit is in the audit log.

---

## 9. Seat holds, tiers and the payment webhook (the inventory rules)

These are the rules that stop the event turning into chaos. The pages already behave as if they hold; the server has to make them true.

**Holds.** When an order is created (step 5 above), reserve the seats in the **same atomic step** that checks them, with an `expiresAt` (10 minutes). While held they count as taken, so the page shows fewer `seatsLeft`. Release the hold when: the order fails or is reversed, PesaPal reports it cancelled, or `expiresAt` passes (a background job every minute, or lazily on every seat check). If two people take the last seat in the same second, exactly one gets the hold and the other gets `409 sold_out`. If PesaPal confirms **after** the hold expired, re-check the seats: if still free, issue the tickets; if sold to someone else meanwhile, mark the order `failed` and refund through PesaPal (alert the Studio).

**Tiers and early bird.** The Studio models a tier switch with two things the server must enforce:
- a **window**: `onSaleFrom` and `onSaleUntil` on a type (server clock);
- a **cap**: the type's `seats` (e.g. an "Early bird" with 50 seats). When the cap is sold the type is `soldOut`, which is the "after the first 50 tickets" switch; the next type ("Regular") is simply the one still buyable.
`window` in the public shape is computed by the server (`upcoming` before the start, `ended` after the end, `open` otherwise), so a stale browser clock cannot sell an expired tier. Validate again at order time, not only when listing.

**Capacity.** `seats` per type is a hard cap. Count `valid + used + held` against it (never `void`). The public `soldOut` flips the moment the last seat is taken or held, and the event page's "Sold out" follows on its next fetch (the page refetches every 30 seconds and after every purchase).

**The webhook is the only thing that completes an order.** Never trust the redirect back to the website, or a client saying "I paid". Only PesaPal's IPN (and a server-side status check against PesaPal when the buyer returns) moves an order from `pending` to `completed`; only then create the tickets and send the email. Verify the IPN (the order's `OrderTrackingId` against PesaPal's status API, not the IPN body alone), make it **idempotent** (the same IPN twice issues the tickets once), and log every transition.

---

## 10. The ticket itself: codes, PDF and email

- **Code.** One unguessable code per seat, as in step 7. The QR on the website encodes **only the code string** (`TKT-XXXXXXXX`); the door looks it up. Nothing sensitive (name, price, event) is in the QR. If you later want offline-verifiable tickets, sign the code (HMAC) and put the signature in the QR; the Studio reads the first `TKT-` match, so a longer payload that starts with or contains the code still works.
- **One QR = one entry.** Enforced by section 5. A second scan answers `used` with the time, which the Studio shows in amber.
- **Email + PDF.** On completion, email the buyer a clean mobile-friendly **PDF** with one page per ticket: event title, date, venue, type and perk, the QR code, the code in large type, and the order reference and total on a receipt page. Attach it and also show the codes in the email body. If the PDF or email fails, retry; never fail the order, and the page still shows the codes (it does). Complimentary tickets get the same email without a price.
- **Resend.** Optional but useful: `POST tickets/sales/:code/resend` (Content Manager, Super Admin) to email a ticket again. Rate-limit it. The Studio does not call it yet; tell us the path when it exists and we add the button.

---

## 11. Frontend behaviour you can rely on

What the screens do, so the API can match without guessing:

- **Checkout** shows the price, then the charges, then the total *before* the pay button; for a free order it shows no charges and the button reads "Get N free tickets". It asks the event's `questions` under the buyer's details. Guest checkout only: name, email, phone.
- **Types** show their `perk`, "Opens {date}" for `upcoming`, "Until {date}" while open, "Sales ended" for `ended`, "Only N left" at 10 or fewer, "Sold out", and the card says "Free entry" when `fromUGX` is 0.
- **After purchase**: QR per ticket, Save QR, Print, and **Add to calendar** (an .ics the page builds itself).
- **Studio, Tickets**: post and edit (types with perks and sales windows, one-tap presets General / VIP / Early bird / Student / Group / Free, checkout questions typed or chosen from a list, kind of event, organiser, order limit and the event's own terms), sell-through bars, copy link.
- **Studio, Sales**: totals, sales by type, search, CSV (including the answers), **Issue free tickets**, **Void**.
- **Studio, Check-in**: pick the event, scan (the browser's own detector where it exists, a built-in decoder elsewhere, so iPhones work) or type; green / amber / red answers with a buzz and a beep; last scans; a running count; **offline mode** (section 5). On a dropped connection mid-scan the phone falls back to its downloaded list on its own.

---

## 12. Linking a ticket to a news event (new, optional)

The client wants a News & Events post (an Event article) to be able to point at the ticket people buy for it. **Optional**: most articles are information only and never have a ticket, so nothing changes for them.

**What you need to do (all of it):**
1. Add a nullable `ticketEventId` column/field to the article, accepted on `POST` and `PATCH content/news` and returned by `GET content/news` (Studio).
2. Return it from the public `GET content/events` and `GET content/events/:id`, as `null` unless the linked ticket exists and is not a Draft.
3. Tell us when it is deployed so we add `VITE_EVENT_TICKET_LINK=true` to the Studio's `.env.production`. Not before: until then the Studio sends nothing new.

**One new nullable field on the article, nothing else:**

```jsonc
Article { ..., "ticketEventId": "tkt_evt_showcase" | null }   // content/news (Studio) and content/events (public)
```

- `POST` / `PATCH content/news` accept `ticketEventId` (optional, `null` clears it). Validate that the ticket exists. Ignore it, or store `null`, when the article's category is not `Event`.
- One ticket belongs to **one article**. The Studio moves a link itself (it clears the other article's `ticketEventId` before setting the new one), so you may also enforce uniqueness and answer `409` if a second article claims the same ticket.
- `GET content/events` and `GET content/events/:id` (public) return `ticketEventId` **only when that ticket is not a Draft**; otherwise `null`. A ticket that no longer exists is `null` too. Do not leak drafts.
- Deleting a ticket does not need to touch articles: the pages treat a link to a missing ticket as no link.
- **Why the link sits on the article, not the ticket:** the news post is about the event and the ticket is what is sold for it. One side holds the link, so the two can never disagree; the ticket page finds its article by looking up which public event has that `ticketEventId`.

**Until your field exists (interim, frontend only, nothing for you to build):** the public site and the Studio link an Event to its ticket themselves when the ticket has the **same title** (case, accents and punctuation ignored) on a **day inside the event's dates**; a Draft ticket never matches. That is what makes the **Get tickets** button work on the live site today. A `ticketEventId` you return always wins; the title and day match then only covers older posts that have no link. The Studio's "create a ticket for this event" / "create the event post for this ticket" prefill the same title and day, so the two match without anyone typing it twice. The code is `matchTicketForEvent` in `src/utils/tickets.js`.

**A payment link on an Event (new, optional, same pattern):** an Event paid outside the ticket system can carry an https `paymentUrl`; its page shows it as **Pay for event** when the event has no ticket (a ticket on sale takes that button's place). Add a nullable `paymentUrl` to the article, accepted on `POST` and `PATCH content/news` (`null` clears it; accept only `https://` links; store `null` unless the category is `Event`), returned by `GET content/news` and by the public `GET content/events` and `GET content/events/:id`. The Studio sends it only when built with `VITE_EVENT_PAYMENT_LINK=true` (set it after the server has the field); until then nothing new is sent.

**News and event images must be links, not image data.** `GET content/events/:id` currently returns the poster as a `data:image/jpeg;base64,…` string (about 560,000 characters). WhatsApp, Facebook and X ignore that for link previews, and it makes every event list heavy. Please store an uploaded news/event image in Spaces and return the CDN `https://` link, as is already done for ticket and streaming posters (replace or delete the file with the post; convert existing posts too).

**Frontend, so you know what to expect.** Built in demo mode. Against the live API the Studio shows the "Tickets (optional)" section and sends the field **only when it is built with `VITE_EVENT_TICKET_LINK=true`**; until then the Studio sends exactly what it sends today. Public pages just read `ticketEventId` when it is present:
- The event's page shows **Get tickets** (with "From UGX …" and seats left) while the ticket is on sale; "Tickets on sale from {date}", "Sold out" or "Ticket sales are closed" otherwise; nothing when there is no link.
- Event cards (home, "More News & Events") get a **Tickets available** badge while the ticket can be bought. The ticket page links back with **About this event**.
- The Studio article form lets staff choose an existing ticket, **create a ticket from the article** (prefilled), or leave it on "No tickets"; the ticket form has the matching optional "News event" choice.

---

## 13. Restricted ticket types: access codes (new, optional)

Some tickets are only for certain people. Example, **The Holiday Camp Break**: *Kings & Queens School Winners* (UGX 150,000), *School Club Members* (250,000) and *Non Club Members* (300,000). The cheapest tiers are the restricted ones, so without a check anyone could buy them. Checkout is guest-only (no accounts), so eligibility is proven with an **access code** that staff give to each winning school or club.

**What you need to do (all of it, and it must be enforced on the server: a lock that only exists in the browser can be bypassed by anyone):**
1. **Store codes on a ticket type.** `TicketType` gets `restricted: boolean` (default `false`) and `accessCodes: [{ id, code, label, maxUses, used }]`. `label` is who it was given to ("Namirembe High School"); `maxUses` is how many tickets the code covers; `used` is yours to count and return, and the Studio never sends it back. Accept both on `POST tickets/events` and `PATCH tickets/events/:id` (the Studio sends `accessCodes` without `used`). Compare codes **ignoring case, spaces and dashes** (the Studio shows `ABCD-EFGH`; buyers will type `abcd efgh`). A code is unique within the event.
2. **Never return codes publicly.** The public ticket type (`GET tickets/events`, `GET tickets/events/:id`) gets only `locked: true` for a restricted type. No `accessCodes`, no counts. The Studio list (`GET tickets/studio/events`) returns them with `used`.
3. **Unlock check (for the buyer's screen only):** `POST tickets/events/:id/unlock { typeId, code }` → `200 { remaining }`, where `remaining = maxUses - used` for that code on that type. It uses nothing up. Any failure (unknown code, a code for a different type, used up, event not on sale) is the **same** `422` with one message: *"That code isn't valid for this ticket, or it has been used up."* so codes cannot be guessed from the answers. **Rate-limit it per IP** (a handful of tries a minute) and log failures.
4. **Check again on the order.** `POST payments/orders { kind: "ticket", items: [{ ticketTypeId, qty, accessCode? }] }`: for a restricted type, `accessCode` is required and must belong to that type, with `used + qty <= maxUses`; otherwise the same `422`. Never trust that the buyer unlocked it first. All or nothing: a refused item refuses the whole order and uses nothing.
5. **Count uses like seats.** Take the uses **when the seats are held** (section 9) and give them back when a hold expires or a ticket is voided, so two people cannot both spend a code's last use, and an abandoned checkout does not burn it.
6. **Record the code on each sale** (`TicketSale.accessCode`, the label is enough in the CSV) so staff can see which school bought what. Add code creation, edits, removal and every use to the audit log. A code with uses cannot be deleted (`409`), and `maxUses` cannot go below `used`.
7. **`fromUGX` (the public "From" price) should skip locked types**: the cheapest type a visitor can buy without a code. Otherwise a card says "From UGX 150,000" for a tier most people cannot buy. The website already works this price out from the types (so it is correct whatever the server sends), but the server's value should agree.
8. Tell us when it is deployed so we add **`VITE_TICKET_ACCESS_CODES=true`** to the Studio's `.env.production` (and `.env.development` if you test locally). Not before: until then the Studio hides the "Restricted" option and sends nothing new, and the website shows no locks.

**Frontend, so you know what to expect.** Built in demo mode with the same rules in the mock store.
- **Studio, ticket form:** each type has a "Restricted: only people with a code can buy this" tick. When on, a list of codes (given to, code, tickets allowed, used, copy, remove) and "Add a code" (a readable `ABCD-EFGH` is made for you; you can edit it). A restricted type with no codes shows "nobody can buy this ticket type until you add one".
- **Website checkout:** a locked type shows its name and price with "Needs an access code", a code box and **Unlock**. A good code opens the type for that order ("your code covers N tickets") and the quantity is capped by what the code still allows as well as seats and the order limit. Each locked item sends its `accessCode` with the order.
- Nothing about this changes tickets that are not restricted.
- **A school's own link:** `/tickets/:id?type=<optionId>&code=<CODE>` opens checkout with that option unlocked (one `unlock` request; with no `type`, each locked option is tried in turn). The code is removed from the address bar after it is read, and a wrong or used-up code leaves the box filled with the usual single message. The Studio's access-codes step has **Copy link** and **Copy message** per code (a WhatsApp-ready text with the option, price, link, code and number), and the codes CSV has a **Link** column; both need the ticket saved first.
- **Who bought with which code:** sales are matched to the school by `TicketSale.accessCode` (ignoring case, spaces and dashes). The Studio sales list and CSV get a **Given to** column and the check-in result shows **Given to: <school>** under the option, so gate staff can ask for the student ID. This only needs `accessCode` on the sale (§13.6) and on the check-in result's ticket.

---

## 14. Events with no seats and events over several days (new)

Two things the client's **Holiday Camp Break** (6 to 9 December, Sese Island, places not seats, three tiers) showed up. Neither needs anything from you to keep working today; the second needs one optional field to switch on.

**A. "Seats" is now "tickets available", and a type can have no limit.** Not every event has seats (a camp has places, a fundraiser or an open day may have no cap at all).
- The Studio and the website now say **tickets** instead of seats ("Tickets available", "N tickets left", "Get your ticket").
- A ticket type has a **No limit** tick. **Nothing new is sent**: a no-limit type is saved as **`seats: 100000`**, the largest value your validation accepts (section 2: `seats` 1 to 100,000). The Studio treats `seats >= 100000` as "no limit" (no total, no progress bar, "No limit" where a count would be) and the website treats a public `seatsLeft >= 50000` as no limit (it shows no "N left" and the type never reads "sold out" in practice).
- **Nothing for you to build.** If you want it done properly later, the clean version is `seats: null` (or `unlimited: true` on the type) meaning no cap: skip the capacity check and the seat hold for that type, and send `unlimited: true` on the public type instead of a huge `seatsLeft`. Tell us and we will switch the frontend over; until then the sentinel works with the API exactly as it is.

**B. An optional end date and time for events over several days.** A ticket has `startsAt` only, so a camp shows "Sun 6 Dec" with no return day.
- Add an optional, nullable **`endsAt`** (ISO) to the ticket event, accepted on `POST tickets/events` and `PATCH tickets/events/:id`, returned by `GET tickets/studio/events`, `GET tickets/events` and `GET tickets/events/:id`. Validate: if present, `startsAt` must be set and `endsAt` must be **after** `startsAt`. Ignore it, or store `null`, when empty.
- Where it shows: the ticket page, the ticket list and the Studio cards show the range ("Sun, 6 Dec 2026, 8:00 – Wed, 9 Dec 2026, 14:00", or just the end time on the same day), and the **Add to calendar** file ends at `endsAt` instead of three hours after the start. Check-in and sales are unchanged.
- **Switch:** the Studio shows the "Ends (optional)" field and sends `endsAt` **only when built with `VITE_TICKET_ENDS_AT=true`** (in demo mode it is on). Until you ship it, add nothing: the Studio sends exactly what it sends today. Add the variable to the Studio's `.env.production` when it is deployed.

---

## What stays with us (frontends)

The ticket pages and QR codes, the Studio screens, the Copy link and the title form's ticket picker, SEO for ticket pages, and switching the services from mocks to these endpoints one at a time as you confirm each. Questions: ask here and we will answer in this file.

---

## 15. A "tick to agree" checkout question (new, optional)

For events with young attendees (The Holiday Camp Break: "All attendants must provide parents' consent") the buyer ticks **"I have my parent or guardian's consent to attend"** before paying.

**What you need to do:** accept a third checkout question kind, `agree`, next to `text` and `choice`:

```jsonc
TicketQuestion { id, label, kind: "text" | "choice" | "agree", options?, required }
```

- `agree` has no `options`. The buyer's answer in `answers[questionId]` is the string `"Yes"` (or empty when not ticked and the question is not required).
- When `required`, refuse the order with the usual `422` unless the answer is exactly `"Yes"`; when not required, accept `""` or `"Yes"` and nothing else.
- Return the answer with the sale like any other answer (it appears in the Studio's CSV and sales).
- Tell us when it is deployed so we add **`VITE_TICKET_AGREE_QUESTIONS=true`** to the Studio's `.env.production`. Until then the Studio does not offer the option and sends nothing new; put the consent sentence in the ticket's **Terms**, which buyers already see before paying.

**Frontend:** the Studio's Rules step offers a **Parent consent** preset and "A tick to agree" as an answer kind; checkout shows it as a checkbox with a clear message when it is missing.

