/* Organisers, Studio Side (realm: admin) */
// Admins create organiser accounts (from an approved request), send the
// invite that sets the password, turn access off and on, set the revenue
// share, and pay payout requests. Organisers never sign themselves up.
// Live: `voting/studio/organizers…`, `voting/studio/payouts…`; the Studio sends the invite link itself (no email yet).
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Campaign, OrganiserRequest, Organizer, PayoutRequest, StudioCampaign } from "../types";
import { campaignStore, toStudio } from "../voting/votingStore";
import { organizerStore, payoutStore, toPublicOrganizer, type OrganizerRow } from "./organizerStore";

const INVITE_DAYS = 7;

export interface StudioOrganizer extends Organizer {
  campaigns: { id: Id; title: string; publishStatus: Campaign["publishStatus"]; status: string }[];
  revenueUGX: number;
  openPayouts: number;
}

const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, "0")).join("");
const issueInvite = (row: OrganizerRow) => organizerStore.update(row.id, { invite: { token: newToken(), expiresAt: new Date(Date.now() + INVITE_DAYS * 86400_000).toISOString(), usedAt: null } })!;

function withFigures(o: OrganizerRow): StudioOrganizer {
  const owned = campaignStore.list().filter((c) => c.organizerId === o.id).map((c) => toStudio(c));
  return {
    ...toPublicOrganizer(o),
    campaigns: owned.map((c) => ({ id: c.id, title: c.title, publishStatus: c.publishStatus, status: c.status })),
    revenueUGX: owned.reduce((s, c) => s + c.revenueFromVotesUGX + c.revenueFromVipUGX, 0),
    openPayouts: payoutStore.list().filter((p) => p.organizerId === o.id && p.status === "requested").length,
  };
}

export const listOrganizers = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<StudioOrganizer>(routes.studioOrganizers, { ...admin, signal }) : mockApi(() => organizerStore.list().map(withFigures).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), 200, signal);

/* Live (VITE_API_MOCKS=false): the server makes the account, the draft and the invite, and keeps only the invite's hash. */
const admin = { realm: "admin" as const };
const orgPath = (id: Id) => `${routes.studioOrganizers}/${id}`;

/**
 * Approving a request: the organiser's account (found by email, or made new),
 * a draft campaign they own, and an invite unless they already have a
 * password. Returns what the invite panel needs.
 */
export const approveAsOrganizer = (request: OrganiserRequest, draft: Omit<Campaign, "id" | "organizerId">) =>
  !useMockApi
    ? http.post<{ organizer: StudioOrganizer; campaign: StudioCampaign; inviteToken: string | null }>(`${routes.studioOrganizers}/approve`, { requestId: request.id, campaign: draft }, admin)
    : mockApi(() => {
    const email = request.email.trim().toLowerCase();
    if (!email) throw new ApiError("The request has no email address to invite.", 422);
    let row = organizerStore.list().find((o) => o.email.toLowerCase() === email) ?? null;
    if (!row) {
      row = organizerStore.create({
        orgName: request.orgName.trim(),
        contactName: request.contactName.trim(),
        email,
        phone: request.phone.trim(),
        password: "",
        status: "invited",
        sharePercent: 70,
        logo: "",
        invite: null,
        createdAt: new Date().toISOString(),
      });
    }
    if (!row.password) row = issueInvite(row);
    const campaign = campaignStore.create({ ...draft, organizer: row.orgName, organizerBadge: "verified", organizerId: row.id, publishStatus: "draft" } as Campaign);
    return { organizer: withFigures(row), campaign: toStudio(campaign), inviteToken: row.password ? null : row.invite!.token };
  }, 400);

/** A fresh invite link (also how a forgotten password is reset). The old link stops working. */
export const resendInvite = (id: Id) =>
  !useMockApi ? http.post<{ organizer: StudioOrganizer; inviteToken: string }>(`${orgPath(id)}/invite`, undefined, admin) : mockApi(() => {
    const row = organizerStore.get(id);
    if (!row) throw new ApiError("Organiser not found.", 404);
    return { organizer: withFigures(issueInvite(row)), inviteToken: organizerStore.get(id)!.invite!.token };
  });

/** Turn access off (signed out on their next request) or back on. */
export const setOrganizerAccess = (id: Id, enabled: boolean) =>
  !useMockApi ? http.post<StudioOrganizer>(`${orgPath(id)}/access`, { enabled }, admin) : mockApi(() => {
    const row = organizerStore.get(id);
    if (!row) throw new ApiError("Organiser not found.", 404);
    const status: Organizer["status"] = !enabled ? "disabled" : row.password ? "active" : "invited";
    return withFigures(organizerStore.update(id, { status })!);
  });

export const setOrganizerShare = (id: Id, sharePercent: number) =>
  !useMockApi ? http.post<StudioOrganizer>(`${orgPath(id)}/share`, { sharePercent }, admin) : mockApi(() => {
    const n = Number(sharePercent);
    if (!Number.isInteger(n) || n < 0 || n > 100) throw new ApiError("The share is a whole number from 0 to 100.", 422);
    return withFigures(organizerStore.update(id, { sharePercent: n })!);
  });

/* Payouts */

export type StudioPayout = PayoutRequest & { orgName: string; campaignTitle: string };

export const listPayoutRequests = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<StudioPayout>(routes.studioPayouts, { ...admin, signal }) : mockApi((): StudioPayout[] => {
    const orgs = new Map(organizerStore.list().map((o) => [o.id, o.orgName]));
    const titles = new Map(campaignStore.list().map((c) => [c.id, c.title]));
    return payoutStore
      .list()
      .map((p) => ({ ...p, orgName: orgs.get(p.organizerId) ?? "Removed organiser", campaignTitle: titles.get(p.campaignId) ?? "Removed campaign" }))
      .sort((a, b) => (a.status === b.status ? b.requestedAt.localeCompare(a.requestedAt) : a.status === "requested" ? -1 : 1));
  }, 200, signal);

/** After paying by mobile money or bank: the provider's reference closes it. */
export const markPayoutPaid = (id: Id, reference: string) =>
  !useMockApi ? http.post<PayoutRequest>(`${routes.studioPayouts}/${id}/paid`, { reference }, admin) : mockApi(() => {
    const row = payoutStore.get(id);
    if (!row) throw new ApiError("Payout request not found.", 404);
    if (row.status === "paid") throw new ApiError("This payout is already marked paid.", 409);
    if (!reference.trim()) throw new ApiError("Enter the payment reference.", 422);
    return payoutStore.update(id, { status: "paid", paidAt: new Date().toISOString(), reference: reference.trim() });
  });
