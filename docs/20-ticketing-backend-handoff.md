# 20. Backend handoff: ticketing

For Josh. The Studio and the main website screens for tickets are built and run on mocks (demo mode). This is exactly what the API has to do so we can switch them to live. Same rule as the other modules: **the server is the only authority on price, seats and tickets**. The pages show prices for display; never trust an amount, a seat count or a ticket status sent by a client.

---

## 1. What it is

The client posts **a ticket** in the Studio (Website > Tickets): an image, what it is for, an optional date and venue, and one or more **ticket types** (Regular, VIP…) each with a price and a number of seats. People buy on the main website (`/tickets`, `/tickets/:id`) **without an account**, paying through PesaPal. Each ticket gets a **code** (`TKT-XXXXXXXX`) shown with a QR code and emailed to the buyer. Staff see who bought (and export it) and **check people in at the door** by scanning the code.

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
  "types": [{ "id": "tt_regular", "name": "Regular", "priceUGX": 30000, "seats": 120, "sold": 3 }]   // sold: server-filled
}

// Public shape (what the website gets): seats left instead of capacity, no drafts
PublicTicketEvent {
  "id", "title", "description", "image", "startsAt", "venue",
  "status": "On sale" | "Closed",
  "types": [{ "id", "name", "priceUGX", "seatsLeft": 117, "soldOut": false }],
  "soldOut": false,          // every type sold out
  "fromUGX": 30000           // the lowest type price
}

Ticket {
  "code": "TKT-8JRLAW9L", "eventId", "typeId", "typeName",
  "buyerName", "email", "phone", "amountUGX": 30000,
  "paidAt": "...", "orderRef": "TKT-ORD-...",
  "status": "valid" | "used" | "void", "usedAt": null | "..."
}
```

Validation on create and update (Studio): `title` 1 to 120 chars; `description` 1 to 3,000; `image` an `https:` URL; `venue` up to 200; at least **one** type; type `name` unique within the event, 1 to 80 chars; `priceUGX` an integer 0 to 10,000,000 (0 is a free ticket); `seats` an integer 1 to 100,000 and **never below the number already sold**; a type that has sold tickets cannot be removed. Changing a type's price applies to **new** purchases only.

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
| `POST tickets/check-in` `{ code }` | **every Studio role** | See section 5. |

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
2. **Limits:** the event must be `On sale` (`409 not_on_sale`); 1 to **10 tickets** per order in total (`422`); `qty` a positive integer; buyer `name` (2 to 80), valid `email`, `phone` (7 to 20) all required (`422`).
3. **Seats, atomically.** Check and reserve in one step. Not enough left in a type: `409 sold_out` with the type's name in the message (the page shows it). **Hold the seats while PesaPal is open** (suggest 15 minutes) so two people cannot pay for the last seat; release them if the order fails, is reversed or the hold expires. A failed order must sell nothing.
4. **Rate-limit** order creation per IP, as for votes.
5. **Codes only after payment.** On PesaPal's confirmation (IPN or the status check) create one `Ticket` per seat, each with a **unique, unguessable code**: `TKT-` plus 8 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no look-alikes, so it can be read out at the door), from a cryptographically secure source, with a uniqueness check. Never derive it from the order or a counter.
6. **`GET payments/orders/:reference`** (the payer's own order, existing) answers, once completed, `kind: "ticket"` and `tickets: [{ code, typeId, typeName }]`. The website shows them with QR codes. (`status`: `pending | completed | failed | reversed`, as today.)
7. **PesaPal's callback URL** for ticket orders is `/payment/return/tickets/:eventId` on the main site (the page that finishes the payment inside the PesaPal window or in a tab).
8. **Reversal:** set that order's tickets to `void` and release the seats. A `void` ticket fails check-in.

---

## 5. Check-in (`POST tickets/check-in { code }`)

Normalise the code (trim, upper-case). Answer:
- `{ "result": "valid", "ticket": Ticket }`: the ticket exists and is `valid`. **Mark it `used` with `usedAt = now`, atomically**, so two phones scanning at once cannot both get `valid`.
- `{ "result": "used", "ticket": Ticket }`: it was already used (the Studio shows when).
- `{ "result": "invalid" }`: no such code, or the ticket is `void`.

Rate-limit this per user and per IP (a scanner should never need more than a few calls a second) and write every check-in to the audit log (who, when, which ticket). The Studio check-in page works on a phone at the door, so keep it fast.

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

Door
- [ ] `valid` then `used` then `used` for the same code (lower-case input works); an unknown code is `invalid`; a `void` ticket is `invalid`.
- [ ] Two simultaneous check-ins of one code: exactly one gets `valid`.
- [ ] Any Studio role can check in; only the allowed roles can see sales or edit events.
- [ ] Every check-in and event edit is in the audit log.

---

## What stays with us (frontends)

The ticket pages and QR codes, the Studio screens, the Copy link and the title form's ticket picker, SEO for ticket pages, and switching the services from mocks to these endpoints one at a time as you confirm each. Questions: ask here and we will answer in this file.
