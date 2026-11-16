/* Organiser Results And Payments (realm: organizer) */
// Read-only: a campaign's standings and money, and every payment for the
// organiser's campaigns. Payments carry no voter details (none are kept).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Contestant, VoteOrderRow } from "../types";
import { contestantStore, orderStore, platformVotes, standings, toStudio } from "../voting/votingStore";
import { requireOrganizer } from "./organizerStore";
import { myCampaigns, ownedCampaign } from "./ownership";

export interface CampaignResults {
  standings: Contestant[];
  totalVotes: number;
  /** Counted before the campaign moved onto the platform (an imported result). */
  carriedVotes: number;
  paidVotes: number;
  freeVotes: number;
  vipBuyers: number;
  revenueUGX: number;
  payments: number;
  /** Completed payments per day (Kampala), oldest first, for the last 14 days. */
  daily: { date: string; votes: number; amountUGX: number }[];
}

const kampalaDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" });

const org = { realm: "organizer" as const };
const portal = (path: string) => `${routes.organizerPortal}/${path}`;

export const getMyResults = (campaignId: Id, { signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<CampaignResults>(portal(`campaigns/${campaignId}/results`), { ...org, signal }) : mockApi((): CampaignResults => {
    const { campaign } = ownedCampaign(campaignId);
    const figures = toStudio(campaign);
    const done = orderStore.list().filter((o) => o.campaignId === campaignId && o.status === "completed");
    const paidVotes = done.filter((o) => o.kind === "votes").reduce((s, o) => s + o.votes, 0);
    const days = Array.from({ length: 14 }, (_, i) => kampalaDay(new Date(Date.now() - (13 - i) * 86400_000).toISOString()));
    const daily = days.map((date) => {
      const that = done.filter((o) => kampalaDay(o.createdAt) === date);
      return { date, votes: that.reduce((s, o) => s + o.votes, 0), amountUGX: that.reduce((s, o) => s + o.amountUGX, 0) };
    });
    const onPlatform = platformVotes(campaignId);
    return {
      standings: standings(campaignId),
      totalVotes: figures.totalVotes,
      carriedVotes: Math.max(0, figures.totalVotes - onPlatform),
      paidVotes,
      // Everything cast on the platform that wasn't bought: free daily and VIP votes.
      freeVotes: Math.max(0, onPlatform - paidVotes),
      vipBuyers: figures.vipVoters,
      revenueUGX: figures.revenueFromVotesUGX + figures.revenueFromVipUGX,
      payments: figures.orders,
      daily,
    };
  }, 200, signal);

/** Every payment for my campaigns, newest first. */
export const listMyPayments = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<VoteOrderRow>(portal("payments"), { ...org, signal }) : mockApi((): VoteOrderRow[] => {
    const mine = new Map(myCampaigns(requireOrganizer()).map((c) => [c.id, c.title]));
    const names = new Map(contestantStore.list().map((c) => [c.id, c.fullName]));
    return orderStore
      .list()
      .filter((o) => mine.has(o.campaignId))
      .map((o) => ({ ...o, campaignTitle: mine.get(o.campaignId)!, contestantName: o.participantId ? names.get(o.participantId) ?? "Removed contestant" : "" }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, 200, signal);
