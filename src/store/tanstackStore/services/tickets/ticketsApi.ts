/* Tickets Service */
// The public ticket pages (guest checkout through PesaPal) and the Studio's
// ticket management: posting a ticket, the sales list and check-in at the
// door. Contract and server rules: docs/20-ticketing-backend-handoff.md.
// Demo mode keeps everything in the browser, so the whole flow can be tried;
// live, the server prices the order, checks seats and issues the codes.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { CheckInResult, GuestListEntry, IssuedTicket, IssueTicketsInput, OfflineCheckIn, PublicTicketEvent, PublicTicketType, SyncResult, TicketBuyer, TicketEvent, TicketSale } from "../types";
import type { Checkout } from "../voting/campaignsApi";
import { ticketEventsSeed } from "@/data/tickets";
import { maxPerOrderOf, normalizeAccessCode, typeWindow } from "@/utils/tickets";

const events = createCollection<TicketEvent>("ticket-events", ticketEventsSeed as TicketEvent[], { idPrefix: "tkt_evt" });
const sales = createCollection<TicketSale>("ticket-sales", [], { idPrefix: "sale" });

/* Mock helpers */

const soldOf = (eventId: Id, typeId: Id) => sales.list().filter((s) => s.eventId === eventId && s.typeId === typeId && s.status !== "void").length;

/** Codes avoid look-alikes (no 0/O or 1/I), so they can be read out at the door. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `TKT-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

/** Tickets bought with one access code (a voided ticket gives its use back). */
const usedOfCode = (eventId: Id, typeId: Id, code: string) =>
  sales.list().filter((s) => s.eventId === eventId && s.typeId === typeId && s.status !== "void" && normalizeAccessCode(s.accessCode) === normalizeAccessCode(code)).length;

const withSold = (e: TicketEvent): TicketEvent => ({
  ...e,
  types: e.types.map((t) => ({
    ...t,
    sold: soldOf(e.id, t.id),
    ...(t.accessCodes ? { accessCodes: t.accessCodes.map((c) => ({ ...c, used: usedOfCode(e.id, t.id, c.code) })) } : {}),
  })),
});

/** The one error for every code failure (wrong, wrong tier, used up), so codes cannot be guessed from the answers. */
const badCode = () => new ApiError("That code isn't valid for this ticket, or it has been used up.", 422, { code: "bad_code" });

/** How many more tickets this code allows for the type, or throws. */
function codeRoom(e: TicketEvent, typeId: Id, code: string | undefined): number {
  const t = e.types.find((x) => x.id === typeId);
  const match = t?.accessCodes?.find((c) => code && normalizeAccessCode(c.code) === normalizeAccessCode(code));
  if (!t || !match) throw badCode();
  const room = match.maxUses - usedOfCode(e.id, typeId, match.code);
  if (room < 1) throw badCode();
  return room;
}

function toPublic(e: TicketEvent): PublicTicketEvent {
  const types = e.types.map((t) => {
    const seatsLeft = Math.max(0, t.seats - soldOf(e.id, t.id));
    return {
      id: t.id, name: t.name, priceUGX: t.priceUGX, perk: t.perk, seatsLeft, soldOut: seatsLeft === 0,
      ...(t.restricted ? { locked: true } : {}),
      window: typeWindow(t) as PublicTicketType["window"], onSaleFrom: t.onSaleFrom ?? null, onSaleUntil: t.onSaleUntil ?? null,
    };
  });
  const buyable = types.filter((t) => t.window === "open" && !t.soldOut);
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    image: e.image,
    startsAt: e.startsAt,
    endsAt: e.endsAt ?? null,
    venue: e.venue,
    organizer: e.organizer ?? "",
    category: e.category ?? "",
    maxPerOrder: maxPerOrderOf(e),
    terms: e.terms ?? "",
    status: e.status === "Closed" ? "Closed" : "On sale",
    types,
    questions: e.questions ?? [],
    soldOut: types.length > 0 && types.every((t) => t.soldOut),
    // The cheapest ticket a person can buy right now (else the cheapest there is).
    fromUGX: Math.min(...(buyable.length ? buyable : types).map((t) => t.priceUGX)),
  };
}

/* Public */

/** Tickets on sale. Live: `GET tickets/events`. */
export const listTicketEvents = ({ signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.getArray<PublicTicketEvent>(routes.ticketEvents, { signal })
    : mockApi(() => events.list().filter((e) => e.status === "On sale").map(toPublic), 250, signal);

/** One ticket page; a draft is not found. Live: `GET tickets/events/:id`. */
export const getTicketEvent = (id: Id, { signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.get<PublicTicketEvent>(`${routes.ticketEvents}/${encodeURIComponent(id)}`, { signal })
    : mockApi(() => {
        const e = events.get(id);
        if (!e || e.status === "Draft") throw new ApiError("We could not find that ticket.", 404);
        return toPublic(e);
      }, 250, signal);

export interface BuyTicketsInput {
  eventId: Id;
  /** `accessCode` only for a restricted type (docs/20 §13). */
  items: { typeId: Id; qty: number; accessCode?: string }[];
  buyer: TicketBuyer;
  /** Answers to the event's questions, keyed by question id. */
  answers?: Record<string, string>;
}
/** Live: a PesaPal checkout. Demo: the tickets, already issued. */
export type BuyTicketsResult = Checkout | { reference: string; amountUGX: number; tickets: IssuedTicket[] };

/**
 * Buy tickets, no account needed. Live: `POST payments/orders`
 * `{ kind: "ticket", eventId, items: [{ ticketTypeId, qty }], buyer }`: the
 * server prices it from the ticket types, checks the seats (`409 sold_out`)
 * and answers a checkout for the PesaPal window; the codes exist only once
 * PesaPal confirms. Demo: the pause stands in for PesaPal.
 */
export function buyTickets({ eventId, items, buyer, answers }: BuyTicketsInput): Promise<BuyTicketsResult> {
  if (!useMockApi) {
    const body = { kind: "ticket", eventId, items: items.map((i) => ({ ticketTypeId: i.typeId, qty: i.qty, ...(i.accessCode ? { accessCode: i.accessCode } : {}) })), buyer, ...(answers ? { answers } : {}) };
    return http.post<Checkout>(routes.paymentOrders, body);
  }
  return mockApi(() => {
    const e = events.get(eventId);
    if (!e || e.status !== "On sale") throw new ApiError("Tickets are not on sale.", 409);
    const chosen = items.filter((i) => i.qty > 0);
    const count = chosen.reduce((n, i) => n + i.qty, 0);
    if (count < 1) throw new ApiError("Choose at least one ticket.", 422);
    if (count > maxPerOrderOf(e)) throw new ApiError(`You can buy up to ${maxPerOrderOf(e)} tickets at a time.`, 422);
    if (!buyer.name.trim() || !buyer.email.trim() || !buyer.phone.trim()) throw new ApiError("Enter your name, email and phone.", 422);

    for (const q of e.questions ?? []) {
      const a = answers?.[q.id]?.trim() ?? "";
      if (q.required && !a) throw new ApiError(`Please answer: ${q.label}`, 422);
      if (a && q.kind === "choice" && !q.options?.includes(a)) throw new ApiError(`Choose one of the options for: ${q.label}`, 422);
      if (a && q.kind === "agree" && a !== "Yes") throw new ApiError(`Please tick: ${q.label}`, 422);
      if (a.length > 120) throw new ApiError(`Keep the answer to ${q.label} under 120 characters.`, 422);
    }
    // Seats first, so a failed order sells nothing.
    for (const i of chosen) {
      const t = e.types.find((x) => x.id === i.typeId);
      if (!t) throw new ApiError("That ticket type is not available.", 422);
      if (typeWindow(t) !== "open") throw new ApiError(`${t.name} tickets are not on sale right now.`, 409, { code: "not_open" });
      if (t.seats - soldOf(e.id, t.id) < i.qty) throw new ApiError(`${t.name} tickets are sold out or have too few left.`, 409, { code: "sold_out" });
      // A restricted type needs a code that is for this type and has uses left.
      if (t.restricted && codeRoom(e, t.id, i.accessCode) < i.qty) throw badCode();
    }
    const reference = `TKT-ORD-${Date.now().toString(36).toUpperCase()}`;
    const paidAt = new Date().toISOString();
    const tickets: IssuedTicket[] = [];
    let amountUGX = 0;
    for (const i of chosen) {
      const t = e.types.find((x) => x.id === i.typeId)!;
      for (let n = 0; n < i.qty; n++) {
        const code = newCode();
        tickets.push({ code, typeId: t.id, typeName: t.name });
        amountUGX += t.priceUGX;
        sales.create({
          id: code, code, eventId: e.id, typeId: t.id, typeName: t.name,
          buyerName: buyer.name.trim(), email: buyer.email.trim(), phone: buyer.phone.trim(),
          amountUGX: t.priceUGX, paidAt, orderRef: reference, status: "valid", usedAt: null, source: "purchase", answers,
          accessCode: t.restricted ? (t.accessCodes?.find((c) => normalizeAccessCode(c.code) === normalizeAccessCode(i.accessCode))?.code ?? null) : null,
        });
      }
    }
    return { reference, amountUGX, tickets };
  }, 1400);
}

/**
 * Check an access code before paying, so the buyer can see the tier unlock. It uses nothing up: the order checks
 * the code again. Live: `POST tickets/events/:id/unlock { typeId, code }` → `{ remaining }`, one generic 422 for
 * every failure (docs/20 §13). Demo: the same rules in the browser.
 */
export function unlockTicketType(eventId: Id, typeId: Id, code: string): Promise<{ remaining: number }> {
  if (!useMockApi) return http.post<{ remaining: number }>(`${routes.ticketEvents}/${encodeURIComponent(eventId)}/unlock`, { typeId, code });
  return mockApi(() => {
    const e = events.get(eventId);
    if (!e || e.status !== "On sale") throw badCode();
    return { remaining: codeRoom(e, typeId, code) };
  }, 500);
}

/* Studio (realm: admin) */

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.ticketEvents}/${encodeURIComponent(id)}`;

/** Every ticket, drafts included, with how many are sold. Live: `GET tickets/studio/events`. */
export const listStudioTicketEvents = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<TicketEvent>(routes.ticketStudioEvents, { ...admin, signal }) : mockApi(() => events.list().map(withSold), 250, signal);

export const createTicketEvent = (data: NewRow<TicketEvent>) =>
  !useMockApi ? http.post<TicketEvent>(routes.ticketEvents, data, admin) : mockApi(() => events.create({ ...data, createdAt: new Date().toISOString() }));

export const updateTicketEvent = (id: Id, data: Partial<TicketEvent>) =>
  !useMockApi ? http.patch<TicketEvent>(path(id), data, admin) : mockApi(() => events.update(id, data));

/** A ticket with sales cannot be deleted: close it instead (`409 has_sales`). */
export const deleteTicketEvent = (id: Id) =>
  !useMockApi
    ? http.del(path(id), admin)
    : mockApi(() => {
        if (sales.list().some((s) => s.eventId === id)) throw new ApiError("Tickets were sold for this. Close it instead of deleting it.", 409, { code: "has_sales" });
        events.remove(id);
      });

/** Who bought. Live: `GET tickets/events/:id/sales`. */
export const listTicketSales = (eventId: Id, { signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.getArray<TicketSale>(`${path(eventId)}/sales`, { ...admin, signal })
    : mockApi(() => sales.list().filter((s) => s.eventId === eventId).sort((a, b) => b.paidAt.localeCompare(a.paidAt)), 250, signal);

/**
 * Issue complimentary tickets (a guest, cast, press): no payment, amount 0,
 * marked `complimentary` with a note. Live: `POST tickets/events/:id/issue`
 * `{ typeId, qty, name, email?, phone?, note }` → the new `TicketSale[]`;
 * the server checks seats like a purchase, takes `issuedBy` from the session
 * and emails the codes when there is an email.
 */
export function issueTickets(eventId: Id, input: IssueTicketsInput): Promise<TicketSale[]> {
  if (!useMockApi) return http.post<TicketSale[]>(`${path(eventId)}/issue`, input, admin);
  return mockApi(() => {
    const e = events.get(eventId);
    if (!e) throw new ApiError("We could not find that ticket.", 404);
    const t = e.types.find((x) => x.id === input.typeId);
    if (!t) throw new ApiError("That ticket type is not available.", 422);
    if (!Number.isInteger(input.qty) || input.qty < 1 || input.qty > maxPerOrderOf(e)) throw new ApiError(`Issue 1 to ${maxPerOrderOf(e)} tickets at a time.`, 422);
    if (!input.name.trim() || !input.note.trim()) throw new ApiError("Enter the guest's name and why they get a free ticket.", 422);
    if (t.seats - soldOf(e.id, t.id) < input.qty) throw new ApiError(`${t.name} has only ${Math.max(0, t.seats - soldOf(e.id, t.id))} seats left.`, 409, { code: "sold_out" });
    const reference = `TKT-COMP-${Date.now().toString(36).toUpperCase()}`;
    const paidAt = new Date().toISOString();
    return Array.from({ length: input.qty }, () => {
      const code = newCode();
      return sales.create({
        id: code, code, eventId: e.id, typeId: t.id, typeName: t.name,
        buyerName: input.name.trim(), email: input.email?.trim() ?? "", phone: input.phone?.trim() ?? "",
        amountUGX: 0, paidAt, orderRef: reference, status: "valid", usedAt: null, source: "complimentary", note: input.note.trim(), issuedBy: "You",
      });
    });
  }, 400);
}

/**
 * Void a ticket (a refund, a lost or duplicated ticket): it fails check-in and
 * frees the seat. A checked-in ticket cannot be voided. Live:
 * `PATCH tickets/sales/:code { status: "void" }`.
 */
export const voidTicket = (code: string) =>
  !useMockApi
    ? http.patch<TicketSale>(`${routes.ticketSales}/${encodeURIComponent(code)}`, { status: "void" }, admin)
    : mockApi(() => {
        const s = sales.get(code);
        if (!s) throw new ApiError("We could not find that ticket.", 404);
        if (s.status === "used") throw new ApiError("That ticket was already checked in.", 409);
        return sales.update(code, { status: "void" }) as TicketSale;
      }, 300);

/**
 * Email a ticket's whole order again (every ticket in it not void), with the
 * PDF, to the address it was bought or issued with, or to `to`: a corrected
 * address, which replaces it on the whole order. Live:
 * `POST tickets/sales/:code/resend { to? }` → `{ sent, to }`; `409 no_email`
 * without an address, `409 mail_off` while the server has no mailbox set up,
 * `502 send_failed` if the send fails (the sale then shows it failed).
 */
export const resendTickets = (code: string, to?: string): Promise<{ sent: number; to: string }> =>
  !useMockApi
    ? http.post<{ sent: number; to: string }>(`${routes.ticketSales}/${encodeURIComponent(code)}/resend`, to ? { to } : {}, admin)
    : mockApi(() => {
        const s = sales.get(code);
        if (!s) throw new ApiError("We could not find that ticket.", 404);
        const email = to?.trim().toLowerCase() || s.email;
        if (!email) throw new ApiError("This ticket has no email address to send it to.", 409, { code: "no_email" });
        const order = sales.list().filter((x) => x.orderRef === s.orderRef);
        for (const x of order) sales.update(x.id, { email, emailStatus: "sent", emailedAt: new Date().toISOString(), emailError: null });
        return { sent: order.filter((x) => x.status !== "void").length, to: email };
      }, 400);

/**
 * Check a ticket in at the door. Live: `POST tickets/check-in { code, eventId? }`
 * → `{ result: "valid" | "used" | "invalid" | "wrong_event", ticket?, eventTitle? }`.
 * "valid" marks it used, so the same code is "used" the second time. With an
 * `eventId` a ticket for another event is "wrong_event" and is NOT marked used.
 */
export function checkInTicket({ code, eventId }: { code: string; eventId?: Id }): Promise<CheckInResult> {
  const clean = code.trim().toUpperCase();
  if (!useMockApi) return http.post<CheckInResult>(routes.ticketCheckIn, { code: clean, ...(eventId ? { eventId } : {}) }, admin);
  return mockApi(() => {
    const s = sales.get(clean);
    if (!s || s.status === "void") return { result: "invalid" as const };
    if (eventId && s.eventId !== eventId) return { result: "wrong_event" as const, ticket: s, eventTitle: events.get(s.eventId)?.title };
    if (s.status === "used") return { result: "used" as const, ticket: s };
    const used = sales.update(clean, { status: "used", usedAt: new Date().toISOString() });
    return { result: "valid" as const, ticket: used ?? s };
  }, 300);
}

/**
 * The door's offline guest list for one event: every valid or used ticket's
 * code, type and buyer name, nothing else (no email or phone). Live:
 * `GET tickets/events/:id/guest-list`, open to every Studio role like check-in.
 */
export const getGuestList = (eventId: Id): Promise<GuestListEntry[]> =>
  !useMockApi
    ? http.getArray<GuestListEntry>(`${path(eventId)}/guest-list`, admin)
    : mockApi(() => sales.list().filter((s) => s.eventId === eventId && s.status !== "void").map((s) => ({ code: s.code, typeName: s.typeName, buyerName: s.buyerName, status: s.status as "valid" | "used" })), 300);

/**
 * Replay check-ins made offline, oldest first. Live: `POST tickets/check-in/sync
 * { eventId, checkIns: [{ code, at }] }` → one answer per code: `valid` (marked
 * used, with `usedAt` = `at`), `used` (someone else got in first) or `invalid`.
 */
export function syncCheckIns(eventId: Id, checkIns: OfflineCheckIn[]): Promise<SyncResult[]> {
  if (!useMockApi) return http.post<SyncResult[]>(`${routes.ticketCheckIn}/sync`, { eventId, checkIns }, admin);
  return mockApi(() => checkIns.map(({ code, at }) => {
    const s = sales.get(code);
    if (!s || s.status === "void" || s.eventId !== eventId) return { code, result: "invalid" as const };
    if (s.status === "used") return { code, result: "used" as const };
    sales.update(code, { status: "used", usedAt: at });
    return { code, result: "valid" as const };
  }), 400);
}
