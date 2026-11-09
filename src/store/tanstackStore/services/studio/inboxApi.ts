/* Studio Inbox Service (realm: admin) */
// The bell in the Studio header: what arrived that needs someone (a contact
// message, a booking, an organiser request or payout, the maintenance balance),
// for this staff member. Live: auth/studio/inbox
// (server/src/services/studio/notifications.mjs). Mocks keep a few samples.
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";

const admin = { realm: "admin" as const };

export interface StudioNotification {
  id: Id;
  event: string;
  title: string;
  body: string;
  /** The Studio page it opens, e.g. /studio/bookings. */
  path: string;
  read: boolean;
  createdAt: string;
}

export interface Inbox {
  items: StudioNotification[];
  unread: number;
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
let samples: StudioNotification[] = [
  { id: "n1", event: "enquiry", title: "A new message from the contact form", body: 'From Nakamya Faith, about "Acting classes".', path: "/studio", read: false, createdAt: ago(2) },
  { id: "n2", event: "booking", title: "A new talent booking request", body: "Mwesigwa Paul asked for 2 talents.", path: "/studio/bookings", read: false, createdAt: ago(60) },
  { id: "n3", event: "organiser-request", title: "An organiser asks to run a campaign", body: "Kampala Arts Collective.", path: "/studio/voting/requests", read: true, createdAt: ago(60 * 26) },
];
const mockInbox = (): Inbox => ({ items: samples, unread: samples.filter((n) => !n.read).length });

export const getInbox = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<Inbox>(routes.studioInbox, { ...admin, signal }) : mockApi(mockInbox, 150, signal);

/** Marks these read, or all of them without ids. */
export const markInboxRead = (ids?: Id[]) =>
  !useMockApi
    ? http.post<Inbox>(routes.studioInboxRead, ids ? { ids } : {}, admin)
    : mockApi(() => {
        samples = samples.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n));
        return mockInbox();
      });
