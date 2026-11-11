/* Vote Audit Service (Studio, realm: admin) */
// Where every vote in a campaign came from: votes by source, the check that
// each contestant's total matches its records, and the list of every vote.
// Live: `GET voting/studio/campaigns/:id/votes/summary`, `…/votes` and `…/vip-passes`.
// No payment details exist anywhere: a paid vote is known by PesaPal's
// reference and transaction id, and by the buyer's account if signed in.
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { contestantStore, orderStore } from "./votingStore";

export type VoteSource = "free" | "vipDaily" | "bought" | "vipInstant";

export interface VoteTotals {
  imported: number;
  free: number;
  vipDaily: number;
  bought: number;
  vipInstant: number;
  total: number;
}

export interface ContestantVotes extends VoteTotals {
  id: Id;
  fullName: string;
  number: number;
  /** The contestant's running total, as the leaderboard shows it. */
  counter: number;
  /** Whether `counter` equals what this contestant's records add up to. */
  matches: boolean;
  difference: number;
}

export interface VoteSummary {
  totals: VoteTotals;
  contestants: ContestantVotes[];
  check: { matches: boolean; mismatched: number };
  people: { freeVoters: number; signedInBuyers: number };
  records: { freeVotes: number; vipCredits?: number; orders: number; reversedOrders: number };
}

export interface VoteRecord {
  id: Id;
  at: string;
  type: VoteSource;
  /** A reversed payment shows, but its votes were taken back. */
  status: "counted" | "reversed";
  participantId: Id;
  contestantName: string;
  contestantNumber: number | null;
  votes: number;
  /** Null for a payment made signed out. Name and email only for Super Admin and Moderator. */
  voter: { voterRef: string; name?: string; email?: string } | null;
  reference?: string;
  transactionId?: string;
  method?: string;
  amountUGX?: number;
  /** Given automatically by a VIP pass, on its `day`. */
  auto?: boolean;
  day?: number;
}

export interface VoteLedgerFilters {
  type?: VoteSource;
  participantId?: Id;
  /** One voter's votes (a VIP pass's history). */
  memberId?: Id;
}

/** A VIP pass and how far its automatic daily votes have got. */
export interface VipPassRow {
  id: Id;
  memberId: Id;
  /** Name, email and how they sign in for Super Admin and Moderator only. */
  voter: { voterRef: string; name?: string; email?: string; signsInWith?: "google" | "apple" | null };
  /** Their event ticket code: Super Admin and Moderator only. */
  ticketCode?: string;
  contestantName: string | null;
  contestantNumber: number | null;
  dailyVotes: number;
  /** Days of votes given (the payment day is day 1); null until it's set up. */
  day: number | null;
  votesGiven: number | null;
  nextCreditAt: string | null;
  /** active: votes still coming · finished: voting closed · revoked: payment reversed · waiting: set up on the next run */
  state: "active" | "finished" | "revoked" | "waiting";
  since: string;
}

export interface VoteLedgerPage {
  items: VoteRecord[];
  /** Pass as `before` for the next page; null on the last. */
  next: string | null;
  /** Whether this Studio role sees voter names and emails. */
  identities: boolean;
}

const path = (campaignId: Id) => `${routes.studioCampaigns}/${campaignId}/votes`;
const admin = { realm: "admin" as const };
const zero = (): VoteTotals => ({ imported: 0, free: 0, vipDaily: 0, bought: 0, vipInstant: 0, total: 0 });

export function getVoteSummary(campaignId: Id, { signal }: RequestOptions = {}): Promise<VoteSummary> {
  if (!useMockApi) return http.get<VoteSummary>(`${path(campaignId)}/summary`, { ...admin, signal });
  // Demo: free votes live in each voter's browser, so only payments are traced; the rest counts as carried over.
  return mockApi(() => {
    const orders = orderStore.list().filter((o) => o.campaignId === campaignId && o.status === "completed");
    const totals = zero();
    const contestants = contestantStore
      .list()
      .filter((c) => c.campaignId === campaignId)
      .map((c) => {
        const t = zero();
        for (const o of orders.filter((x) => x.participantId === c.id)) t[o.kind === "vip" ? "vipInstant" : "bought"] += o.votes;
        t.imported = Math.max(0, c.votes - t.bought - t.vipInstant);
        t.total = c.votes;
        (Object.keys(t) as (keyof VoteTotals)[]).forEach((k) => (totals[k] += t[k]));
        return { id: c.id, fullName: c.fullName, number: c.number, counter: c.votes, matches: true, difference: 0, ...t };
      })
      .sort((a, b) => b.total - a.total || a.number - b.number);
    return { totals, contestants, check: { matches: true, mismatched: 0 }, people: { freeVoters: 0, signedInBuyers: 0 }, records: { freeVotes: 0, orders: orders.length, reversedOrders: 0 } };
  }, 250, signal);
}

export function listVotes(campaignId: Id, filters: VoteLedgerFilters & { before?: string; limit?: number }, { signal }: RequestOptions = {}): Promise<VoteLedgerPage> {
  if (!useMockApi) {
    return http.list<VoteRecord>(path(campaignId), { ...admin, signal, params: { ...filters } }).then(({ items, meta }) => ({
      items,
      next: (meta?.next as string | null) ?? null,
      identities: Boolean(meta?.identities),
    }));
  }
  return mockApi(() => {
    const names = new Map(contestantStore.list().map((c) => [c.id, c]));
    const items = orderStore
      .list()
      .filter((o) => o.campaignId === campaignId && (o.status === "completed" || o.status === "reversed"))
      .filter((o) => (!filters.participantId || o.participantId === filters.participantId) && (!filters.type || filters.type === (o.kind === "vip" ? "vipInstant" : "bought")))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((o): VoteRecord => ({
        id: o.id,
        at: o.createdAt,
        type: o.kind === "vip" ? "vipInstant" : "bought",
        status: o.status === "reversed" ? "reversed" : "counted",
        participantId: o.participantId ?? "",
        contestantName: names.get(o.participantId ?? "")?.fullName ?? "Removed contestant",
        contestantNumber: names.get(o.participantId ?? "")?.number ?? null,
        votes: o.votes,
        voter: null,
        reference: o.reference,
        transactionId: "",
        method: o.method,
        amountUGX: o.amountUGX,
      }));
    return { items, next: null, identities: true };
  }, 250, signal);
}

/** Every VIP pass in a campaign, newest first. Demo: none (passes live in each voter's browser). */
export function getVipPasses(campaignId: Id, { signal }: RequestOptions = {}): Promise<{ items: VipPassRow[]; identities: boolean }> {
  if (!useMockApi) {
    return http.list<VipPassRow>(`${routes.studioCampaigns}/${campaignId}/vip-passes`, { ...admin, signal }).then(({ items, meta }) => ({ items, identities: Boolean(meta?.identities) }));
  }
  return mockApi(() => ({ items: [], identities: true }), 250, signal);
}

/** Email a VIP voter their pass (daily votes, ticket code, the account to sign in with), with an optional note. */
export function emailVipPass({ passId, note }: { passId: Id; note?: string }): Promise<{ to: string }> {
  if (!useMockApi) return http.post<{ to: string }>(`${routes.studioVipPasses}/${passId}/email`, { ...(note ? { note } : {}) }, admin);
  return mockApi(() => ({ to: "voter@example.com" }), 400);
}
