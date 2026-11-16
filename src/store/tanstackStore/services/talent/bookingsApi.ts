/* Talent Bookings Service */
// Guests send a request (public, no sign-in); the Studio works through them
// (realm: admin). The server re-checks everything: required fields, lengths,
// that each talent exists, and a rate limit per IP on the public POST.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Booking, BookingRequest, BookingStatus, TalentOutcome } from "../types";
import { bookingsSeed } from "@/data/bookings";
import { talentStore } from "./talentApi";

const bookings = createCollection<Booking>("bookings", bookingsSeed as Booking[], { idPrefix: "bk" });

const STATUS_LABEL: Record<BookingStatus, string> = { new: "New", contacted: "Contacted", confirmed: "Confirmed", declined: "Declined" };
const OUTCOME_LABEL: Record<TalentOutcome, string> = { pending: "pending", confirmed: "confirmed", unavailable: "unavailable", declined: "declined" };
const now = () => new Date().toISOString();

/** Next reference: BK-1004 after BK-1003. Never reused. */
function nextReference() {
  const top = Math.max(1000, ...bookings.list().map((b) => Number(b.reference?.slice(3)) || 0));
  return `BK-${top + 1}`;
}

// Requests saved before references and history existed still read cleanly.
const complete = (b: Booking): Booking => ({
  ...b,
  reference: b.reference || `BK-${b.id.replace(/\D/g, "").padStart(4, "0")}`,
  activity: b.activity ?? [{ at: b.createdAt, kind: "received", text: "Request received from the website" }],
});

// Live: `talent/bookings` (server/src/services/talent/bookings.mjs).
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.talentBookings}/${id}`;

export interface BookingReceipt {
  id: Id;
  reference: string;
  status: "received";
  talentIds: string[];
  name: string;
  email: string;
  phone: string;
}

/* Public: a guest's request for one or more talents (POST talent/bookings) */
export function requestBooking(request: BookingRequest): Promise<BookingReceipt> {
  if (!useMockApi) return http.post<BookingReceipt>(routes.talentBookings, request);
  return mockApi(() => {
    const bookable = new Set(talentStore.list().filter((t) => t.published).map((t) => t.talentId));
    const talentIds = [...new Set(request.talentIds)].filter((id) => bookable.has(id));
    if (!talentIds.length) throw new ApiError("Choose at least one talent.", 422);
    if (!request.name?.trim()) throw new ApiError("Enter your name.", 422);
    if (!request.email?.trim() && !request.phone?.trim()) throw new ApiError("Leave an email or a phone number so we can reach you.", 422);
    const createdAt = now();
    const row = bookings.create({
      ...request,
      talentIds,
      reference: nextReference(),
      status: "new",
      activity: [{ at: createdAt, kind: "received", text: "Request received from the website" }],
      createdAt,
    });
    // What the guest's confirmation shows: enough to follow up, nothing private.
    return { id: row.id, reference: row.reference, status: "received" as const, talentIds, name: row.name, email: row.email, phone: row.phone };
  }, 600);
}

/* Studio (realm: admin). `by` is the signed-in staff member for the mock;
   live, the API takes it from the session and ignores the page's. */
const newestFirst = (a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
export const listBookings = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Booking>(routes.talentBookings, { ...admin, signal }) : mockApi(() => bookings.list().map(complete).sort(newestFirst), 250, signal);

/** Status, per-talent outcomes and replies, each written into the history. */
export function updateBooking(id: Id, data: Partial<Booking> & { by?: string; via?: string }) {
  if (!useMockApi) {
    const { status, talentOutcomes, via } = data;
    return http.patch<Booking>(path(id), { status, talentOutcomes, via }, admin);
  }
  return mockApi(() => {
    const current = bookings.get(id);
    if (!current) throw new ApiError("Booking not found.", 404);
    const { by, via, ...patch } = data;
    const row = complete(current);
    const log = [...(row.activity ?? [])];
    const at = now();
    if (via) log.push({ at, kind: "reply", text: `Replied by ${via}`, by });
    if (patch.status && patch.status !== row.status) log.push({ at, kind: "status", text: `${STATUS_LABEL[row.status]} → ${STATUS_LABEL[patch.status]}`, by });
    for (const [talentId, outcome] of Object.entries(patch.talentOutcomes ?? {})) {
      if ((row.talentOutcomes?.[talentId] ?? "pending") !== outcome) log.push({ at, kind: "talent", text: `${talentId} ${OUTCOME_LABEL[outcome]}`, by });
    }
    const talentOutcomes = patch.talentOutcomes ? { ...row.talentOutcomes, ...patch.talentOutcomes } : row.talentOutcomes;
    return bookings.update(id, { ...patch, talentOutcomes, reference: row.reference, activity: log });
  });
}

export function addBookingNote(id: Id, text: string, by?: string) {
  if (!useMockApi) return http.post<Booking>(`${path(id)}/notes`, { text }, admin);
  return mockApi(() => {
    const current = bookings.get(id);
    if (!current) throw new ApiError("Booking not found.", 404);
    const note = text.trim();
    if (!note) throw new ApiError("Write the note first.", 422);
    const row = complete(current);
    return bookings.update(id, { activity: [...(row.activity ?? []), { at: now(), kind: "note", text: note.slice(0, 1000), by }] });
  });
}

export const deleteBooking = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => bookings.remove(id)));
export const setBookingsStatus = ({ ids, status, by }: { ids: Id[]; status: BookingStatus; by?: string }) =>
  !useMockApi ? http.patch<Booking[]>(routes.talentBookings, { ids, status }, admin) : mockApi(() =>
    ids.map((id) => {
      const row = complete(bookings.get(id)!);
      const log = row.status === status ? row.activity : [...(row.activity ?? []), { at: now(), kind: "status" as const, text: `${STATUS_LABEL[row.status]} → ${STATUS_LABEL[status]}`, by }];
      return bookings.update(id, { status, reference: row.reference, activity: log });
    }),
  );
export const deleteBookings = (ids: Id[]) =>
  !useMockApi ? http.del(routes.talentBookings, { ...admin, body: { ids } }) : mockApi(() => ids.forEach((id) => bookings.remove(id)));
