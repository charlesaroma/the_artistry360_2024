/* Organiser Payouts (realm: organizer) */
// An organiser's share of the money their campaigns took through the
// platform (completed payments only; money taken before the platform isn't
// ours to pay). They ask for it once voting has ended; the Studio pays by
// mobile money and marks it paid. Live: `organizer/payouts`.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Campaign, PayoutRequest } from "../types";
import { phaseOf, toStudio } from "../voting/votingStore";
import { payoutStore, requireOrganizer, type OrganizerRow } from "./organizerStore";
import { myCampaigns, ownedCampaign } from "./ownership";

export interface CampaignPayout {
  campaignId: Id;
  title: string;
  status: string;
  revenueUGX: number;
  sharePercent: number;
  shareUGX: number;
  paidUGX: number;
  requestedUGX: number;
  availableUGX: number;
  canRequest: boolean;
  /** Why not, when they can't. */
  reason?: string;
}

const METHODS = ["MTN MoMo", "Airtel Money", "Bank transfer"];

function payoutFor(campaign: Campaign, me: OrganizerRow): CampaignPayout {
  const s = toStudio(campaign);
  const revenue = s.revenueFromVotesUGX + s.revenueFromVipUGX;
  const share = Math.floor((revenue * me.sharePercent) / 100);
  const mine = payoutStore.list().filter((p) => p.campaignId === campaign.id && p.organizerId === me.id);
  const paid = mine.filter((p) => p.status === "paid").reduce((t, p) => t + p.amountUGX, 0);
  const requested = mine.filter((p) => p.status === "requested").reduce((t, p) => t + p.amountUGX, 0);
  const available = Math.max(0, share - paid - requested);
  const ended = phaseOf(campaign) === "finished" && campaign.publishStatus === "published";
  const reason = !ended ? "Payouts open when voting ends." : requested > 0 ? "A request is being processed." : available === 0 ? "Nothing left to pay out." : undefined;
  return {
    campaignId: campaign.id,
    title: campaign.title,
    status: phaseOf(campaign),
    revenueUGX: revenue,
    sharePercent: me.sharePercent,
    shareUGX: share,
    paidUGX: paid,
    requestedUGX: requested,
    availableUGX: available,
    canRequest: !reason,
    reason,
  };
}

const org = { realm: "organizer" as const };
const portal = (path: string) => `${routes.organizerPortal}/${path}`;

export const getMyPayouts = ({ signal }: RequestOptions = {}) =>
  !useMockApi
    ? http.get<{ sharePercent: number; campaigns: CampaignPayout[]; requests: PayoutRequest[] }>(portal("payouts"), { ...org, signal })
    : mockApi(() => {
    const me = requireOrganizer();
    return {
      sharePercent: me.sharePercent,
      campaigns: myCampaigns(me).map((c) => payoutFor(c, me)),
      requests: payoutStore.list().filter((p) => p.organizerId === me.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
    };
  }, 200, signal);

export const requestPayout = ({ campaignId, method, accountName, accountNumber }: Pick<PayoutRequest, "campaignId" | "method" | "accountName" | "accountNumber">) =>
  !useMockApi ? http.post<PayoutRequest>(portal("payouts"), { campaignId, method, accountName, accountNumber }, org) : mockApi(() => {
    const { me, campaign } = ownedCampaign(campaignId);
    const summary = payoutFor(campaign, me);
    if (!summary.canRequest) throw new ApiError(summary.reason ?? "This campaign can't be paid out yet.", 409);
    if (!METHODS.includes(method)) throw new ApiError("Choose how you'd like to be paid.", 422);
    if (!accountName?.trim()) throw new ApiError("Enter the name on the account.", 422);
    if (method !== "Bank transfer" && !/^\+?256\s?7\d{2}\s?\d{3}\s?\d{3}$/.test(accountNumber.trim())) throw new ApiError("Enter a Ugandan mobile money number, e.g. +256 772 000 000.", 422);
    if (method === "Bank transfer" && accountNumber.trim().length < 6) throw new ApiError("Enter the bank account number.", 422);
    return payoutStore.create({
      organizerId: me.id,
      campaignId,
      amountUGX: summary.availableUGX,
      method,
      accountName: accountName.trim(),
      accountNumber: accountNumber.trim(),
      status: "requested",
      requestedAt: new Date().toISOString(),
    });
  }, 400);
