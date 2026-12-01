/* Studio Voting Queries */
import { infiniteQueryOptions, queryOptions, skipToken, useMutation, useQuery } from "@tanstack/react-query";

import * as campaigns from "../../services/voting/studioCampaignsApi";
import * as organisers from "../../services/voting/organisersApi";
import { checkPayment, listVoteOrders } from "../../services/voting/ordersApi";
import { emailVipPass, getVipPasses, getVoteSummary, listVotes, type VoteLedgerFilters } from "../../services/voting/voteAuditApi";
import type { OrganiserRequest, StudioCampaign } from "../../services/types";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";
import { campaignQueries as publicCampaignQueries } from "../site/voting";
import { collectionQueries, type CollectionResource } from "./collection";

export type { CampaignInput, ContestantInput } from "../../services/voting/studioCampaignsApi";
export { registrationFee } from "../../services/voting/studioCampaignsApi";
/** The registration fee and audition videos are on (docs/21); off against the live API until the server has them. */
export { votingRegistration } from "../../services/api/config";
export type { VipPassRow, VoteLedgerFilters, VoteRecord, VoteSource, VoteSummary } from "../../services/voting/voteAuditApi";

export const campaignQueries = {
  ...collectionQueries<StudioCampaign>("campaigns", campaigns.listStudioCampaigns, { label: "campaigns" }),
  // Under the campaigns key, so any campaign or contestant write refreshes them.
  stats: () =>
    queryOptions({
      queryKey: [...adminRoot, "campaigns", "stats"] as const,
      queryFn: ({ signal }) => campaigns.getVotingStats({ signal }),
      meta: { label: "voting stats" },
    }),
  /** Every vote and VIP payment, newest first (Voting › Transactions). */
  orders: () =>
    queryOptions({
      queryKey: [...adminRoot, "campaigns", "orders"] as const,
      queryFn: ({ signal }) => listVoteOrders({ signal }),
      meta: { label: "transactions" },
    }),
  /** Votes by source and the records-match check (under the campaigns key: every vote refreshes it). */
  voteSummary: (campaignId: Id | undefined) =>
    queryOptions({
      queryKey: [...adminRoot, "campaigns", "votes", campaignId, "summary"] as const,
      queryFn: campaignId ? ({ signal }) => getVoteSummary(campaignId, { signal }) : skipToken,
      meta: { label: "vote breakdown" },
    }),
  /** Every vote in a campaign, newest first, 100 at a time. */
  votes: (campaignId: Id | undefined, filters: VoteLedgerFilters = {}) =>
    infiniteQueryOptions({
      queryKey: [...adminRoot, "campaigns", "votes", campaignId, "list", filters] as const,
      queryFn: campaignId ? ({ signal, pageParam }) => listVotes(campaignId, { ...filters, before: pageParam ?? undefined }, { signal }) : skipToken,
      initialPageParam: null as string | null,
      getNextPageParam: (page) => page.next,
      meta: { label: "votes" },
    }),
  /** Every VIP pass in a campaign and how far its automatic daily votes have got. */
  vipPasses: (campaignId: Id | undefined) =>
    queryOptions({
      queryKey: [...adminRoot, "campaigns", "votes", campaignId, "vip-passes"] as const,
      queryFn: campaignId ? ({ signal }) => getVipPasses(campaignId, { signal }) : skipToken,
      meta: { label: "VIP passes" },
    }),
  contestants: (campaignId: Id | undefined) =>
    queryOptions({
      queryKey: [...adminRoot, "campaigns", "contestants", campaignId] as const,
      queryFn: campaignId ? ({ signal }) => campaigns.listContestants(campaignId, { signal }) : skipToken,
      meta: { label: "contestants" },
    }),
};

// Studio edits are what /voting shows: every write refreshes the public copy too.
const alsoInvalidates = [publicCampaignQueries.all()];

export const campaignsResource: CollectionResource<StudioCampaign, campaigns.CampaignInput, Partial<campaigns.CampaignInput>> = {
  noun: "Campaign",
  queries: campaignQueries,
  create: campaigns.createStudioCampaign,
  update: campaigns.updateStudioCampaign,
  remove: campaigns.deleteStudioCampaign,
  alsoInvalidates,
  // The campaign screens show these errors themselves ("locked", "add contestants first").
  handlesErrors: true,
};

/** Take an organiser's campaign off /voting with a reason, or put it back. */
export function useCampaignTakeDown() {
  const meta = { invalidates: [campaignQueries.all(), ...alsoInvalidates], handlesErrors: true };
  const down = useMutation({ mutationFn: ({ id, reason }: { id: Id; reason: string }) => campaigns.takeDownCampaign(id, reason), meta: { ...meta, success: "Campaign taken down" } });
  const up = useMutation({ mutationFn: (id: Id) => campaigns.restoreCampaign(id), meta: { ...meta, success: "Campaign restored to /voting" } });
  return { takeDown: (id: Id, reason: string) => down.mutateAsync({ id, reason }), restore: up.mutateAsync, busy: down.isPending || up.isPending };
}

/** End voting now, or reopen a campaign ended early. */
export function useCampaignClosing() {
  const m = useMutation({
    mutationFn: ({ id, closed }: { id: Id; closed: boolean }) => campaigns.setCampaignClosed(id, closed),
    meta: { invalidates: [campaignQueries.all(), ...alsoInvalidates], success: (_, v) => ((v as { closed: boolean }).closed ? "Voting ended" : "Voting reopened") },
  });
  return { setClosed: (id: Id, closed: boolean) => m.mutateAsync({ id, closed }), busy: m.isPending };
}

/** One campaign's contestants: list and edit. Totals and leaderboards refresh on each write. */
export function useContestants(campaignId: Id | undefined) {
  const query = useQuery(campaignQueries.contestants(campaignId));
  const meta = { invalidates: [campaignQueries.all(), ...alsoInvalidates], handlesErrors: true };
  const create = useMutation({ mutationFn: campaigns.createContestant, meta: { ...meta, success: "Contestant added" } });
  // Many at once, in order so their ballot numbers follow the list. If one fails, say how many went in so nobody adds them twice.
  const createMany = useMutation({
    mutationFn: async (rows: campaigns.ContestantInput[]) => {
      let done = 0;
      try {
        for (const row of rows) {
          await campaigns.createContestant(row);
          done++;
        }
      } catch (err) {
        throw new Error(`${done} of ${rows.length} added before it stopped: ${(err as Error).message}. Close this and check the list before trying again.`, { cause: err });
      }
      return rows.length;
    },
    meta: { ...meta, success: (n) => `${n as number} contestants added` },
  });
  const update = useMutation({ mutationFn: ({ id, data }: { id: Id; data: Partial<campaigns.ContestantInput> }) => campaigns.updateContestant(id, data), meta: { ...meta, success: "Contestant updated" } });
  const remove = useMutation({ mutationFn: campaigns.deleteContestant, meta: { ...meta, success: "Contestant deleted" } });
  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    create: create.mutateAsync,
    createMany: createMany.mutateAsync,
    update: (id: Id, data: Partial<campaigns.ContestantInput>) => update.mutateAsync({ id, data }),
    remove: remove.mutateAsync,
    busy: create.isPending || createMany.isPending || update.isPending || remove.isPending,
  };
}

export const organiserRequestQueries = collectionQueries<OrganiserRequest>("organiser-requests", organisers.listOrganiserRequests, { label: "organiser requests" });
export const organiserRequestsResource: CollectionResource<OrganiserRequest, never, Partial<OrganiserRequest>> = {
  noun: "Request",
  queries: organiserRequestQueries,
  update: organisers.updateOrganiserRequest,
};

/** Transactions › Check, for voting and streaming payments (Finance). */
export { checkPayment };
export type { PaymentCheck } from "../../services/voting/ordersApi";

/** Email a VIP voter their pass again, with a note from the team if one is written. */
export const useEmailVipPass = () =>
  useMutation({
    mutationFn: emailVipPass,
    meta: { success: (r) => `VIP pass sent to ${(r as { to: string }).to}.` },
  });
