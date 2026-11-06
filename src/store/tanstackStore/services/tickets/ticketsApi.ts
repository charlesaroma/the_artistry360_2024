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
import type { CheckInResult, IssuedTicket, PublicTicketEvent, TicketBuyer, TicketEvent, TicketSale } from "../types";
import type { Checkout } from "../voting/campaignsApi";
import { ticketEventsSeed } from "@/data/tickets";
import { MAX_TICKETS_PER_ORDER } from "@/utils/tickets";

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

const withSold = (e: TicketEvent): TicketEvent => ({ ...e, types: e.types.map((t) => ({ ...t, sold: soldOf(e.id, t.id) })) });

function toPublic(e: TicketEvent): PublicTicketEvent {
  const types = e.types.map((t) => {
    const seatsLeft = Math.max(0, t.seats - soldOf(e.id, t.id));
    return { id: t.id, name: t.name, priceUGX: t.priceUGX, seatsLeft, soldOut: seatsLeft === 0 };
  });
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    image: e.image,
    startsAt: e.startsAt,
    venue: e.venue,
    status: e.status === "Closed" ? "Closed" : "On sale",
    types,
    soldOut: types.length > 0 && types.every((t) => t.soldOut),
    fromUGX: types.length ? Math.min(...types.map((t) => t.priceUGX)) : 0,
  };
}

/* Public */

/** Tickets on sale. Live: `GET tickets/events`. */
export const listTicketEvents = ({ signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.get<PublicTicketEvent[]>(routes.ticketEvents, { signal })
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
  items: { typeId: Id; qty: number }[];
  buyer: TicketBuyer;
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
export function buyTickets({ eventId, items, buyer }: BuyTicketsInput): Promise<BuyTicketsResult> {
  if (!useMockApi) {
    const body = { kind: "ticket", eventId, items: items.map((i) => ({ ticketTypeId: i.typeId, qty: i.qty })), buyer };
    return http.post<Checkout>(routes.paymentOrders, body);
  }
  return mockApi(() => {
    const e = events.get(eventId);
    if (!e || e.status !== "On sale") throw new ApiError("Tickets are not on sale.", 409);
    const chosen = items.filter((i) => i.qty > 0);
    const count = chosen.reduce((n, i) => n + i.qty, 0);
    if (count < 1) throw new ApiError("Choose at least one ticket.", 422);
    if (count > MAX_TICKETS_PER_ORDER) throw new ApiError(`You can buy up to ${MAX_TICKETS_PER_ORDER} tickets at a time.`, 422);
    if (!buyer.name.trim() || !buyer.email.trim() || !buyer.phone.trim()) throw new ApiError("Enter your name, email and phone.", 422);

    // Seats first, so a failed order sells nothing.
    for (const i of chosen) {
      const t = e.types.find((x) => x.id === i.typeId);
      if (!t) throw new ApiError("That ticket type is not available.", 422);
      if (t.seats - soldOf(e.id, t.id) < i.qty) throw new ApiError(`${t.name} tickets are sold out or have too few left.`, 409, { code: "sold_out" });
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
          amountUGX: t.priceUGX, paidAt, orderRef: reference, status: "valid", usedAt: null,
        });
      }
    }
    return { reference, amountUGX, tickets };
  }, 1400);
}

/* Studio (realm: admin) */

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.ticketEvents}/${encodeURIComponent(id)}`;

/** Every ticket, drafts included, with how many are sold. Live: `GET tickets/events` (admin token). */
export const listStudioTicketEvents = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<TicketEvent[]>(routes.ticketEvents, { ...admin, signal }) : mockApi(() => events.list().map(withSold), 250, signal);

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
    ? http.get<TicketSale[]>(`${path(eventId)}/sales`, { ...admin, signal })
    : mockApi(() => sales.list().filter((s) => s.eventId === eventId).sort((a, b) => b.paidAt.localeCompare(a.paidAt)), 250, signal);

/**
 * Check a ticket in at the door. Live: `POST tickets/check-in { code }` →
 * `{ result: "valid" | "used" | "invalid", ticket? }`. "valid" marks it used,
 * so the same code is "used" the second time.
 */
export function checkInTicket(code: string): Promise<CheckInResult> {
  const clean = code.trim().toUpperCase();
  if (!useMockApi) return http.post<CheckInResult>(routes.ticketCheckIn, { code: clean }, admin);
  return mockApi(() => {
    const s = sales.get(clean);
    if (!s || s.status === "void") return { result: "invalid" as const };
    if (s.status === "used") return { result: "used" as const, ticket: s };
    const used = sales.update(clean, { status: "used", usedAt: new Date().toISOString() });
    return { result: "valid" as const, ticket: used ?? s };
  }, 300);
}
