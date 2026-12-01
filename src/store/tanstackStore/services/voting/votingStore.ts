/* Voting Store (mock) */
// The one set of voting records. The Studio edits campaigns and contestants
// (studioCampaignsApi); /voting reads the published campaigns and records
// votes and payments (campaignsApi). Every figure the two show (status,
// contestant count, vote totals, revenue, the winner) is computed here from
// these records, never typed, so both sides always agree. Live, the API owns
// all of this (docs/10-voting.md); services only.
import type { Id } from "../api/types";
import { createCollection, createDocument } from "../store/collectionStore";
import type { Audition, Campaign, Contestant, Participant, PublicCampaign, StudioCampaign, VoteOrder } from "../types";
import { youtubeId } from "@/utils/video";
import { votingCampaignsSeed } from "@/data/votingCampaigns";
import { contestantsSeed } from "@/data/votingParticipants";
import { voteOrdersSeed } from "@/data/voteOrders";
import { campaignPhase } from "@/utils/voting";
import { organizerStore } from "../organizer/organizerStore";

// ":3": campaigns gained their organiser (organizerId); older browser copies
// are dropped.
export const campaignStore = createCollection<Campaign>("voting-campaigns:3", votingCampaignsSeed as Campaign[], { idPrefix: "camp" });
export const contestantStore = createCollection<Contestant>("voting-contestants:2", contestantsSeed as Contestant[], { idPrefix: "vp" });
/** Payments: bought votes and VIP packages. Revenue is the sum of the completed ones. */
export const orderStore = createCollection<VoteOrder>("vote-orders", voteOrdersSeed as VoteOrder[], { idPrefix: "ord" });
/** Votes cast on the platform, per contestant, on top of their carried-over count. */
const tally = createDocument<Record<string, number>>("vote-tally", {});

export const phaseOf = (c: Campaign, now = new Date()) => campaignPhase(c, now);

export function addVotes(contestantId: Id, votes: number) {
  const current = tally.get()[contestantId] ?? 0;
  tally.update({ [contestantId]: current + votes });
}

/** The demo checkout completes at once; live, PesaPal's IPN sets the status. */
export function recordOrder(order: Omit<VoteOrder, "id" | "createdAt" | "reference" | "status" | "method">) {
  const stamp = Date.now().toString(36).toUpperCase();
  return orderStore.create({ ...order, reference: `A360-${stamp}`, method: "Demo checkout", status: "completed", createdAt: new Date().toISOString() });
}

/** A campaign's contestants with every vote counted, highest first. */
export function standings(campaignId: Id): Contestant[] {
  const counted = tally.get();
  return contestantStore
    .list()
    .filter((c) => c.campaignId === campaignId)
    .map((c) => ({ ...c, votes: c.votes + (counted[c.id] ?? 0) }))
    .sort((a, b) => b.votes - a.votes || a.number - b.number);
}

/** Votes recorded on the platform for this campaign (not carried-over counts). */
export const platformVotes = (campaignId: Id) => {
  const counted = tally.get();
  return contestantStore.list().filter((c) => c.campaignId === campaignId).reduce((sum, c) => sum + (counted[c.id] ?? 0), 0);
};

/** Whether a campaign charges a registration fee (null or 0: no fee). */
export const chargesRegistration = (c: Pick<Campaign, "registrationFeeUGX">) => (c.registrationFeeUGX ?? 0) > 0;

/**
 * A contestant as /voting sees them: never the Studio's link or payment date, and the video id only once the
 * registration fee is paid (or the campaign charges none), as the API does (docs/21).
 */
export function toParticipant(p: Contestant, campaign: Campaign): Participant {
  const { auditionUrl, registrationPaidAt, ...rest } = p;
  const id = auditionUrl ? youtubeId(auditionUrl) : null;
  let audition: Audition | null = null;
  if (id) audition = !chargesRegistration(campaign) || registrationPaidAt ? { locked: false, videoId: id } : { locked: true };
  return { ...rest, audition };
}

export function toPublic(c: Campaign, now = new Date()): PublicCampaign {
  const board = standings(c.id);
  const status = phaseOf(c, now);
  return {
    ...c,
    // The campaign's own logo, else its organiser's.
    logo: c.logo || (c.organizerId ? organizerStore.get(c.organizerId)?.logo : "") || "",
    status,
    participants: board.length,
    totalVotes: (c.importedVotes ?? 0) + board.reduce((sum, p) => sum + p.votes, 0),
    // Decided by hand when the result came from elsewhere; otherwise the leader once it ends.
    winner: c.winner || (status === "finished" ? board[0]?.fullName : undefined),
  };
}

export function toStudio(c: Campaign, now = new Date()): StudioCampaign {
  // Only money that arrived: pending and failed payments earn nothing.
  const orders = orderStore.list().filter((o) => o.campaignId === c.id && o.status === "completed");
  const fromVotes = orders.filter((o) => o.kind === "votes").reduce((sum, o) => sum + o.amountUGX, 0);
  const fromVip = orders.filter((o) => o.kind === "vip").reduce((sum, o) => sum + o.amountUGX, 0);
  const fromRegistration = orders.filter((o) => o.kind === "registration").reduce((sum, o) => sum + o.amountUGX, 0);
  return {
    ...toPublic(c, now),
    revenueFromVotesUGX: fromVotes,
    revenueFromVipUGX: fromVip,
    revenueFromRegistrationUGX: fromRegistration,
    revenueUGX: (c.importedRevenueUGX ?? 0) + fromVotes + fromVip + fromRegistration,
    orders: orders.length,
    vipVoters: orders.filter((o) => o.kind === "vip").length,
  };
}
