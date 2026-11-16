/* Studio Settings Service */
// Your own account, your email choices, and (a Super Admin only) the team.
// Live: auth/studio/* and studio/team (server/src/services/auth/staff.mjs,
// services/studio/notifications.mjs and services/studio/team.mjs). Mocks
// keep a small stand-in so the page can be looked at without the API.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { AdminUser } from "../types";
import { adminSeed } from "@/data/admins";

const admin = { realm: "admin" as const };

export interface StudioSession {
  id: Id;
  device: string;
  signedInAt: string;
  lastSeenAt: string;
  current: boolean;
}

export interface NotificationSettings {
  /** False until the Zoho mailbox is set on the server: choices save, nothing is sent. */
  mailConfigured: boolean;
  events: { key: string; label: string; on: boolean }[];
}

export interface TeamMember {
  id: Id;
  name: string;
  email: string;
  role: AdminUser["role"];
  status: "active" | "suspended" | "invited";
  lastSignInAt: string | null;
  /** When their set-password link stops working, if one is out. */
  linkExpiresAt: string | null;
  createdAt: string;
}

/** A new or resent set-password link: shown once to pass on, and emailed when the server can. */
export interface IssuedLink {
  member: TeamMember;
  link: string;
  emailed: boolean;
}

const now = () => new Date().toISOString();
const mockTeam: TeamMember[] = adminSeed.map((a) => ({ id: a.id, name: a.name, email: a.email, role: a.role as AdminUser["role"], status: "active", lastSignInAt: now(), linkExpiresAt: null, createdAt: now() }));
const mockEvents = [
  { key: "enquiry", label: "A message arrives from the contact form", on: true },
  { key: "booking", label: "Someone asks to book talent", on: true },
  { key: "organiser-request", label: "An organiser asks to run a campaign", on: true },
  { key: "payout-request", label: "An organiser requests a payout", on: true },
];

/* My account */

export const updateProfile = (changes: { name?: string; email?: string; currentPassword?: string }) =>
  !useMockApi ? http.patch<AdminUser>(routes.studioMe, changes, admin) : mockApi(() => ({ ...mockTeam[0], ...changes }) as AdminUser, 300);

/** Every other device is signed out; this one stays. */
export const changePassword = (body: { currentPassword: string; newPassword: string }) =>
  !useMockApi ? http.post<{ signedOutDevices: number }>(routes.studioPassword, body, admin) : mockApi(() => ({ signedOutDevices: 0 }), 400);

export const listSessions = ({ signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.getArray<StudioSession>(routes.studioSessions, { ...admin, signal })
    : mockApi(() => [{ id: "ses_1", device: "This browser", signedInAt: now(), lastSeenAt: now(), current: true }], 150, signal);

export const endSession = (id: Id) => (!useMockApi ? http.del(`${routes.studioSessions}/${id}`, admin) : mockApi(() => null));
export const endOtherSessions = () =>
  !useMockApi ? http.post<{ signedOutDevices: number }>(`${routes.studioSessions}/revoke-others`, undefined, admin) : mockApi(() => ({ signedOutDevices: 0 }));

export const getNotifications = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<NotificationSettings>(routes.studioNotifications, { ...admin, signal }) : mockApi(() => ({ mailConfigured: false, events: mockEvents }), 150, signal);

/** The keys that should be on; anything the role can't choose is dropped by the server. */
export const setNotifications = (events: string[]) =>
  !useMockApi
    ? http.put<NotificationSettings>(routes.studioNotifications, { events }, admin)
    : mockApi(() => ({ mailConfigured: false, events: mockEvents.map((e) => ({ ...e, on: events.includes(e.key) })) }));

/* Team (Super Admin) */

const noTeamOnMocks = () => new ApiError("Adding people needs the live API.", 409);

export const listTeam = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<TeamMember>(routes.studioTeam, { ...admin, signal }) : mockApi(() => mockTeam, 200, signal);

export const inviteMember = (body: { name: string; email: string; role: AdminUser["role"] }) =>
  !useMockApi ? http.post<IssuedLink>(routes.studioTeam, body, admin) : mockApi<IssuedLink>(() => { throw noTeamOnMocks(); });

export const updateMember = (id: Id, changes: { role?: AdminUser["role"]; status?: "active" | "suspended" }) =>
  !useMockApi ? http.patch<TeamMember>(`${routes.studioTeam}/${id}`, changes, admin) : mockApi<TeamMember>(() => { throw noTeamOnMocks(); });

export const sendLink = (id: Id) =>
  !useMockApi ? http.post<IssuedLink>(`${routes.studioTeam}/${id}/link`, undefined, admin) : mockApi<IssuedLink>(() => { throw noTeamOnMocks(); });

export const removeInvite = (id: Id) => (!useMockApi ? http.del(`${routes.studioTeam}/${id}`, admin) : mockApi(() => { throw noTeamOnMocks(); }));
