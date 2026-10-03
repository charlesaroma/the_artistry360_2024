/* Voting Campaigns Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import type { Participant } from "../types";
import { allCampaigns, pastCampaigns } from "@/data/votingCampaigns";
import { getParticipants } from "@/data/votingParticipants";

export function listCampaigns({ signal }: RequestOptions = {}) {
  return mockApi(() => allCampaigns, 250, signal);
}

export function listPastCampaigns({ signal }: RequestOptions = {}) {
  return mockApi(() => pastCampaigns, 250, signal);
}

/** A campaign with its contestants, leaderboard order. */
export function getCampaign(id: Id, { signal }: RequestOptions = {}) {
  return mockApi(() => {
    const found = allCampaigns.find((c) => c.id === id);
    if (!found) throw new ApiError("Campaign not found.", 404);
    // Demo votes cast in this browser are added on top of the seed.
    const tally = read<Record<string, number>>(TALLY, {});
    const participants = (getParticipants(id) as Participant[])
      .map((p) => ({ ...p, votes: p.votes + (tally[p.id] ?? 0) }))
      .sort((a, b) => b.votes - a.votes);
    const added = participants.reduce((sum, p) => sum + (tally[p.id] ?? 0), 0);
    return { campaign: { ...found, totalVotes: (found.totalVotes ?? 0) + added }, participants };
  }, 250, signal);
}

/* ── Voting (mock) ──
   Live, both go to the API (docs/12-backend-integration.md):
   - a free vote: `POST voting/campaigns/:id/votes` with the voter's token.
     The server allows one per campaign every 24 hours and checks the device
     fingerprint and hashed IP;
   - bought votes: `POST payments/orders` → the PesaPal page. Only PesaPal's
     IPN webhook adds the votes, never the page.
   The mock keeps the same rules in this browser. */

const TALLY = "a360:mock:vote-tally"; // participant id → demo votes added
const FREE = (voterId: Id) => `a360:mock:free-votes:${voterId}`; // campaign id → last free vote
const DAY = 24 * 60 * 60 * 1000;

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
function addVotes(participantId: Id, votes: number) {
  const tally = read<Record<string, number>>(TALLY, {});
  write(TALLY, { ...tally, [participantId]: (tally[participantId] ?? 0) + votes });
}

const VIP = (voterId: Id) => `a360:mock:vip:${voterId}`; // campaignId -> VIP info

interface VipRecord {
  campaignId: Id;
  dailyVotes: number;
  ticketCode: string;
  purchasedAt: string;
}

/** Check if this voter holds active VIP voter status for this campaign. */
export function getVipStatus(voterId: Id | undefined, campaignId: Id): { isVip: boolean; dailyVotes: number; ticketCode?: string } {
  if (!voterId) return { isVip: false, dailyVotes: 1 };
  const records = read<Record<string, VipRecord>>(VIP(voterId), {});
  const record = records[campaignId];
  if (!record) return { isVip: false, dailyVotes: 1 };
  return { isVip: true, dailyVotes: record.dailyVotes || 10, ticketCode: record.ticketCode };
}

/** When this voter's next free/daily vote in the campaign opens, or null if it's open now. */
export function nextFreeVoteAt(voterId: Id | undefined, campaignId: Id): Date | null {
  if (!voterId) return null;
  const last = read<Record<string, string>>(FREE(voterId), {})[campaignId];
  if (!last) return null;
  const next = new Date(new Date(last).getTime() + DAY);
  return next > new Date() ? next : null;
}

export function castFreeVote({ voterId, campaignId, participantId }: { voterId?: Id; campaignId: Id; participantId: Id }) {
  return mockApi(() => {
    if (!voterId) throw new ApiError("Sign in to vote.", 401);
    const next = nextFreeVoteAt(voterId, campaignId);
    if (next) {
      throw new ApiError("You've used today's vote in this campaign.", 429, { code: "free_vote_used", details: { nextAt: next.toISOString() } });
    }
    const vip = getVipStatus(voterId, campaignId);
    const votesToAdd = vip.isVip ? vip.dailyVotes : 1;
    write(FREE(voterId), { ...read<Record<string, string>>(FREE(voterId), {}), [campaignId]: new Date().toISOString() });
    addVotes(participantId, votesToAdd);
    return { participantId, added: votesToAdd, isVip: vip.isVip };
  }, 700);
}

/** Upgrade to VIP Voter: grants daily vote multiplier (e.g. 10 or 12 votes) + free event ticket perk. */
export function becomeVipVoter({ voterId, campaignId, participantId }: { voterId?: Id; campaignId: Id; participantId?: Id }) {
  return mockApi(() => {
    const campaign = allCampaigns.find((c) => c.id === campaignId);
    const dailyVotes = campaign?.vipDailyVotes || 10;
    const ticketCode = `VIP-TKT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    if (voterId) {
      const records = read<Record<string, VipRecord>>(VIP(voterId), {});
      records[campaignId] = {
        campaignId,
        dailyVotes,
        ticketCode,
        purchasedAt: new Date().toISOString(),
      };
      write(VIP(voterId), records);

      // If a participant was passed, also cast today's votes immediately
      if (participantId) {
        write(FREE(voterId), { ...read<Record<string, string>>(FREE(voterId), {}), [campaignId]: new Date().toISOString() });
        addVotes(participantId, dailyVotes);
      }
    } else if (participantId) {
      addVotes(participantId, dailyVotes);
    }

    return {
      success: true,
      ticketCode,
      dailyVotes,
      participantId,
      added: participantId ? dailyVotes : 0,
    };
  }, 1400);
}

/** Demo checkout: the pause stands in for the PesaPal page and its IPN. No sign-in: PesaPal knows the payer. */
export function buyVotes({ participantId, votes }: { campaignId: Id; participantId: Id; votes: number }) {
  return mockApi(() => {
    if (!Number.isInteger(votes) || votes < 1 || votes > 10000) throw new ApiError("Choose between 1 and 10,000 votes.", 422);
    addVotes(participantId, votes);
    return { participantId, added: votes };
  }, 1600);
}
