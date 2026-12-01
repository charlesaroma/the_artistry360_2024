/* Voting Campaigns Service (public) */
// /voting reads the campaigns the Studio publishes (votingStore.ts). Drafts
// never leave the Studio. Votes and payments land in the same records, so the
// Studio's totals and revenue move with every vote.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Participant, PublicCampaign } from "../types";
import { campaignStore, chargesRegistration, contestantStore, phaseOf, recordOrder, addVotes, standings, toParticipant, toPublic } from "./votingStore";

const published = () => campaignStore.list().filter((c) => c.publishStatus === "published");

export function listCampaigns({ signal }: RequestOptions = {}) {
  if (!useMockApi) return http.getArray<PublicCampaign>(routes.votingCampaigns, { signal });
  return mockApi(() => published().map((c) => toPublic(c)), 250, signal);
}

/** A campaign with its contestants, leaderboard order. */
export function getCampaign(id: Id, { signal }: RequestOptions = {}) {
  if (!useMockApi) return http.get<{ campaign: PublicCampaign; participants: Participant[] }>(`${routes.votingCampaigns}/${id}`, { signal });
  return mockApi(() => {
    const found = campaignStore.get(id);
    if (!found || found.publishStatus !== "published") throw new ApiError("Campaign not found.", 404);
    return { campaign: toPublic(found), participants: standings(id).map((p) => toParticipant(p, found)) };
  }, 250, signal);
}

/* Voting
   Live, both go to the API (docs/12-backend-integration.md):
   - a free vote: `POST voting/campaigns/:id/votes` with the voter's token
     and this device's id. The server allows one per voter, and one per
     device, per campaign per day (from midnight, Kampala time), and caps
     each network;
   - bought votes: `POST payments/orders` → the PesaPal page. Only PesaPal's
     IPN webhook adds the votes, never the page.
   The mock keeps the same rules in this browser. */


const FREE = (voterId: Id) => `a360:mock:free-votes:${voterId}`; // campaign id → last free vote
const DAY = 24 * 60 * 60 * 1000;
// The free vote's day runs midnight to midnight in Kampala (UTC+3 all year), as on the server.
const KAMPALA_OFFSET = 3 * 60 * 60 * 1000;
const startOfVotingDay = (now = new Date()) => new Date(Math.floor((now.getTime() + KAMPALA_OFFSET) / DAY) * DAY - KAMPALA_OFFSET);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked: lasts for this visit only.
  }
}

/** Votes count only while voting is open, and only for this campaign's contestants. */
function openCampaign(campaignId: Id, participantId?: Id) {
  const campaign = campaignStore.get(campaignId);
  if (!campaign || campaign.publishStatus !== "published") throw new ApiError("Campaign not found.", 404);
  const phase = phaseOf(campaign);
  if (phase === "upcoming") throw new ApiError("Voting hasn't opened yet.", 409, { code: "not_open" });
  if (phase === "finished") throw new ApiError("Voting has closed for this campaign.", 409, { code: "closed" });
  if (participantId && contestantStore.get(participantId)?.campaignId !== campaignId) throw new ApiError("That contestant isn't in this campaign.", 422);
  return campaign;
}

const DEVICE_KEY = "a360:device";

/**
 * This browser's own id for the one-vote-per-device check: random, made once
 * and kept. Not a secret; the server stores only a keyed hash of it.
 */
function deviceId() {
  try {
    const kept = localStorage.getItem(DEVICE_KEY);
    if (kept && /^[\w-]{16,128}$/.test(kept)) return kept;
    const made = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, made);
    return made;
  } catch {
    // Storage blocked: an id for this visit, so the vote still goes through and the server still checks it.
    return (sessionId ??= crypto.randomUUID());
  }
}
let sessionId: string | undefined;

const VIP = (voterId: Id) => `a360:mock:vip:${voterId}`; // campaignId -> VIP info

interface VipRecord {
  campaignId: Id;
  dailyVotes: number;
  ticketCode: string;
  purchasedAt: string;
  contestantId?: Id;
}

/** A VIP pass's automatic daily votes: who they go to, how far they've got, and when the next come. */
export interface VipPassStatus {
  contestantId: Id | null;
  contestantName: string | null;
  /** Days of votes given; the payment day is day 1. */
  day: number;
  votesGiven: number;
  /** Null once voting has closed. */
  nextCreditAt: string | null;
  running: boolean;
}

/** Check if this voter holds active VIP voter status for this campaign. */
export function getVipStatus(voterId: Id | undefined, campaignId: Id): { isVip: boolean; dailyVotes: number; ticketCode?: string; vip?: VipPassStatus } {
  if (!voterId) return { isVip: false, dailyVotes: 1 };
  const records = read<Record<string, VipRecord>>(VIP(voterId), {});
  const record = records[campaignId];
  if (!record) return { isVip: false, dailyVotes: 1 };
  const dailyVotes = record.dailyVotes || 10;
  // Demo: days are counted from the purchase, not given (nothing runs in the background here).
  const since = Date.now() - new Date(record.purchasedAt).getTime();
  const day = Math.floor(since / DAY) + 1;
  const contestant = record.contestantId ? contestantStore.get(record.contestantId) : undefined;
  return {
    isVip: true,
    dailyVotes,
    ticketCode: record.ticketCode,
    vip: {
      contestantId: record.contestantId ?? null,
      contestantName: contestant?.fullName ?? null,
      day,
      votesGiven: day * dailyVotes,
      nextCreditAt: new Date(new Date(record.purchasedAt).getTime() + day * DAY).toISOString(),
      running: true,
    },
  };
}

/** Send the voter's automatic VIP votes to another contestant, from the next day's on. */
export function setVipContestant({ voterId, campaignId, participantId }: { voterId?: Id; campaignId: Id; participantId: Id }) {
  if (!useMockApi) {
    return http.put<{ contestantId: Id; contestantName: string }>(`${routes.votingCampaigns}/${campaignId}/vip/contestant`, { participantId }, { realm: "member" });
  }
  return mockApi(() => {
    if (!voterId) throw new ApiError("Sign in first.", 401);
    openCampaign(campaignId, participantId);
    const records = read<Record<string, VipRecord>>(VIP(voterId), {});
    if (!records[campaignId]) throw new ApiError("You're not a VIP voter in this campaign.", 404, { code: "not_vip" });
    records[campaignId] = { ...records[campaignId], contestantId: participantId };
    write(VIP(voterId), records);
    return { contestantId: participantId, contestantName: contestantStore.get(participantId)?.fullName ?? "" };
  }, 400);
}

/** When this voter's next free/daily vote in the campaign opens, or null if it's open now. */
export function nextFreeVoteAt(voterId: Id | undefined, campaignId: Id): Date | null {
  if (!voterId) return null;
  const last = read<Record<string, string>>(FREE(voterId), {})[campaignId];
  if (!last) return null;
  // Used today: it opens at the next midnight.
  const today = startOfVotingDay();
  return new Date(last) >= today ? new Date(today.getTime() + DAY) : null;
}

/** The signed-in voter's standing in a campaign: when their next free vote opens, and VIP. */
export interface MyVote {
  nextFreeVoteAt: string | null;
  isVip: boolean;
  dailyVotes: number;
  ticketCode?: string;
  vip?: VipPassStatus;
}

/** Live: `GET voting/campaigns/:id/me`. Demo: read from this browser. */
export function getMyVote(voterId: Id, campaignId: Id, { signal }: RequestOptions = {}): Promise<MyVote> {
  if (!useMockApi) return http.get<MyVote>(`${routes.votingCampaigns}/${campaignId}/me`, { realm: "member", signal });
  return mockApi(() => ({ nextFreeVoteAt: nextFreeVoteAt(voterId, campaignId)?.toISOString() ?? null, ...getVipStatus(voterId, campaignId) }), 0, signal);
}

export function castFreeVote({ voterId, campaignId, participantId }: { voterId?: Id; campaignId: Id; participantId: Id }) {
  if (!useMockApi) {
    return http.post<{ participantId: Id; added: number; isVip: boolean; nextFreeVoteAt: string }>(
      `${routes.votingCampaigns}/${campaignId}/votes`,
      { participantId },
      { realm: "member", headers: { "X-Device-Id": deviceId() } },
    );
  }
  return mockApi(() => {
    if (!voterId) throw new ApiError("Sign in to vote.", 401);
    openCampaign(campaignId, participantId);
    const next = nextFreeVoteAt(voterId, campaignId);
    if (next) {
      throw new ApiError("You've used today's vote in this campaign.", 429, { code: "free_vote_used", details: { nextAt: next.toISOString() } });
    }
    // A VIP voter has no free vote: their daily votes are given automatically.
    const vip = getVipStatus(voterId, campaignId);
    if (vip.isVip) throw new ApiError(`You're a VIP voter: your ${vip.dailyVotes} votes are given automatically every day, so there's no free vote to cast.`, 409, { code: "vip_auto" });
    write(FREE(voterId), { ...read<Record<string, string>>(FREE(voterId), {}), [campaignId]: new Date().toISOString() });
    addVotes(participantId, 1);
    return { participantId, added: 1, isVip: false };
  }, 700);
}

/** A checkout PesaPal is ready for: the page shows `redirectUrl` in its PesaPal window and watches `reference`. */
export interface Checkout {
  reference: string;
  redirectUrl: string;
}

/** Live: a checkout for the PesaPal window. Demo: already added. */
export type BuyVotesResult = Checkout | { participantId: Id; added: number };
export type VipResult = Checkout | { success: boolean; ticketCode: string; dailyVotes: number; participantId?: Id; added: number };

/**
 * Become a VIP voter: the campaign's VIP votes go to the chosen contestant
 * then, and automatically every 24 hours until voting closes, plus a free
 * event ticket. Live: `POST payments/orders` `{ kind: "vip" }`
 * with the voter's token → a checkout for the PesaPal window, like bought
 * votes; the pass and today's votes arrive only when PesaPal confirms.
 * Demo: activated at once.
 */
export function becomeVipVoter({ voterId, campaignId, participantId }: { voterId?: Id; campaignId: Id; participantId?: Id }): Promise<VipResult> {
  if (!useMockApi) return http.post<Checkout>(routes.paymentOrders, { kind: "vip", campaignId, participantId }, { realm: "member" });
  return mockApi(() => {
    const campaign = openCampaign(campaignId, participantId);
    const dailyVotes = campaign.vipDailyVotes || 10;
    const ticketCode = `VIP-TKT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    recordOrder({ campaignId, participantId, kind: "vip", votes: participantId ? dailyVotes : 0, amountUGX: campaign.vipPriceUGX });

    if (voterId) {
      const records = read<Record<string, VipRecord>>(VIP(voterId), {});
      records[campaignId] = { campaignId, dailyVotes, ticketCode, purchasedAt: new Date().toISOString(), contestantId: participantId };
      write(VIP(voterId), records);

      // Day 1's votes go to the chosen contestant at once.
      if (participantId) addVotes(participantId, dailyVotes);
    } else if (participantId) {
      addVotes(participantId, dailyVotes);
    }

    return { success: true, ticketCode, dailyVotes, participantId, added: participantId ? dailyVotes : 0 };
  }, 1400);
}

/** A checkout as the payer's page sees it, after PesaPal sends them back. */
export interface PaymentOrderStatus {
  reference: string;
  status: "pending" | "completed" | "failed" | "reversed";
  kind: "votes" | "vip" | "ticket" | "registration";
  votes: number;
  amountUGX: number;
  campaignId: Id;
  participantId: Id;
  /** A ticket order, once PesaPal confirms: the codes the buyer now holds. */
  tickets?: { code: string; typeId: Id; typeName: string }[];
  /** Failed: why PesaPal turned it down, in its own words ("" when it gave no reason). */
  failReason?: string;
}

/**
 * The payer's own order. The server asks PesaPal while it's pending, and only
 * PesaPal's word (its IPN or that check) adds the votes. Live: `GET payments/orders/:reference`.
 */
export const getPaymentOrder = (reference: string, { signal }: RequestOptions = {}) =>
  http.get<PaymentOrderStatus>(`${routes.paymentOrders}/${encodeURIComponent(reference)}`, { signal });

/**
 * Buy votes. Live: `POST payments/orders` (the price is the server's) → a
 * checkout for the PesaPal window; the votes are added only when PesaPal
 * confirms. Demo: the pause stands in for PesaPal and its IPN.
 * No sign-in either way: PesaPal knows the payer.
 */
export function buyVotes({ campaignId, participantId, votes }: { campaignId: Id; participantId: Id; votes: number }): Promise<BuyVotesResult> {
  if (!useMockApi) return http.post<Checkout>(routes.paymentOrders, { kind: "votes", campaignId, participantId, votes });
  return mockApi(() => {
    if (!Number.isInteger(votes) || votes < 1 || votes > 10000) throw new ApiError("Choose between 1 and 10,000 votes.", 422);
    const campaign = openCampaign(campaignId, participantId);
    recordOrder({ campaignId, participantId, kind: "votes", votes, amountUGX: votes * campaign.votePriceUGX });
    addVotes(participantId, votes);
    return { participantId, added: votes };
  }, 1600);
}

/**
 * Pay a contestant's registration fee, which unlocks their audition video for everyone (docs/21). Anyone may pay
 * (a parent, a relative), once per contestant; no sign-in, PesaPal knows the payer. Live: `POST payments/orders`
 * `{ kind: "registration" }`: the server prices it from the campaign and unlocks the video only when PesaPal
 * confirms. Demo: unlocked at once. Allowed whether or not voting is open: the fee is the school's, not a vote.
 */
export function payRegistration({ campaignId, participantId }: { campaignId: Id; participantId: Id }): Promise<Checkout | { participantId: Id; unlocked: true }> {
  if (!useMockApi) return http.post<Checkout>(routes.paymentOrders, { kind: "registration", campaignId, participantId });
  return mockApi(() => {
    const campaign = campaignStore.get(campaignId);
    if (!campaign || campaign.publishStatus !== "published") throw new ApiError("Campaign not found.", 404);
    const contestant = contestantStore.get(participantId);
    if (contestant?.campaignId !== campaignId) throw new ApiError("That contestant isn't in this campaign.", 422);
    if (!chargesRegistration(campaign)) throw new ApiError("This campaign has no registration fee.", 409, { code: "no_fee" });
    if (contestant.registrationPaidAt) throw new ApiError("The registration fee for this contestant is already paid.", 409, { code: "already_paid" });
    recordOrder({ campaignId, participantId, kind: "registration", votes: 0, amountUGX: campaign.registrationFeeUGX ?? 0 });
    contestantStore.update(participantId, { registrationPaidAt: new Date().toISOString() });
    return { participantId, unlocked: true as const };
  }, 1600);
}
