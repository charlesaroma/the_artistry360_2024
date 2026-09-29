/* Talent Bookings Service */
// Guests send a request (public, no sign-in); the Studio works through them
// (realm: admin). The server re-checks everything: required fields, lengths,
// that each talent exists, and a rate limit per IP on the public POST.
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { Booking, BookingRequest, BookingStatus } from "../types";
import { bookingsSeed } from "@/data/bookings";
import { talentStore } from "./talentApi";

const bookings = createCollection<Booking>("bookings", bookingsSeed as Booking[], { idPrefix: "bk" });

/* Public: a guest's request for one or more talents (POST talent/bookings) */
export function requestBooking(request: BookingRequest) {
  return mockApi(() => {
    const bookable = new Set(talentStore.list().filter((t) => t.published).map((t) => t.talentId));
    const talentIds = [...new Set(request.talentIds)].filter((id) => bookable.has(id));
    if (!talentIds.length) throw new ApiError("Choose at least one talent.", 422);
    if (!request.name?.trim()) throw new ApiError("Enter your name.", 422);
    if (!request.email?.trim() && !request.phone?.trim()) throw new ApiError("Leave an email or a phone number so we can reach you.", 422);
    const row = bookings.create({ ...request, talentIds, status: "new", createdAt: new Date().toISOString() });
    return { id: row.id, status: "received" as const };
  }, 600);
}

/* Studio (realm: admin) */
const newestFirst = (a: Booking, b: Booking) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
export const listBookings = ({ signal }: RequestOptions = {}) => mockApi(() => bookings.list().sort(newestFirst), 250, signal);
export const updateBooking = (id: Id, data: Partial<Booking>) => mockApi(() => bookings.update(id, data));
export const deleteBooking = (id: Id) => mockApi(() => bookings.remove(id));
export const setBookingsStatus = ({ ids, status }: { ids: Id[]; status: BookingStatus }) =>
  mockApi(() => ids.map((id) => bookings.update(id, { status })));
export const deleteBookings = (ids: Id[]) => mockApi(() => ids.forEach((id) => bookings.remove(id)));
