/* Organiser Campaign Queries */
// A partner's own campaigns and contestants. Every write refreshes the
// organiser's views and the public /voting reads, so a new photo shows on the
// site at once.
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import * as campaigns from "../../services/organizer/campaignsApi";
import * as contestants from "../../services/organizer/contestantsApi";
import * as results from "../../services/organizer/resultsApi";
import type { Id } from "../../services/api/types";
import { organizerRoot } from "../keys";
import { campaignQueries as publicCampaigns } from "../site/voting";

export const organizerCampaignQueries = {
  all: () => [...organizerRoot, "campaigns"] as const,
  list: () => queryOptions({ queryKey: [...organizerCampaignQueries.all(), "list"] as const, queryFn: ({ signal }) => campaigns.listMyCampaigns({ signal }), meta: { label: "your campaigns" } }),
  detail: (id: Id) => queryOptions({ queryKey: [...organizerCampaignQueries.all(), "detail", id] as const, queryFn: ({ signal }) => campaigns.getMyCampaign(id, { signal }), meta: { label: "this campaign" } }),
  contestants: (id: Id) => queryOptions({ queryKey: [...organizerCampaignQueries.all(), "contestants", id] as const, queryFn: ({ signal }) => contestants.listMyContestants(id, { signal }), meta: { label: "contestants" } }),
  results: (id: Id) => queryOptions({ queryKey: [...organizerCampaignQueries.all(), "results", id] as const, queryFn: ({ signal }) => results.getMyResults(id, { signal }), meta: { label: "results" }, refetchInterval: 30_000 }),
};

const invalidates = [organizerCampaignQueries.all(), publicCampaigns.all(), [...organizerRoot, "payouts"]];

export const useMyCampaigns = () => useQuery(organizerCampaignQueries.list());
export const useMyCampaign = (id: Id) => useQuery(organizerCampaignQueries.detail(id));
export const useMyResults = (id: Id) => useQuery(organizerCampaignQueries.results(id));

/** Save the campaign's details; the form shows errors itself. */
export function useUpdateMyCampaign(id: Id) {
  const m = useMutation({
    mutationFn: (data: campaigns.OrganizerCampaignInput) => campaigns.updateMyCampaign(id, data),
    meta: { invalidates, handlesErrors: true, success: "Campaign saved" },
  });
  return { save: m.mutateAsync, busy: m.isPending };
}

export function usePublishMyCampaign(id: Id) {
  const m = useMutation({
    mutationFn: (published: boolean) => campaigns.setMyCampaignPublished(id, published),
    meta: { invalidates, handlesErrors: true, success: (_: unknown, published: unknown) => (published ? "Campaign published: it's live on /voting" : "Campaign back to draft") },
  });
  return { setPublished: m.mutateAsync, busy: m.isPending };
}

/** Contestants: add (one or many), edit, move, remove. */
export function useMyContestants(campaignId: Id) {
  const query = useQuery(organizerCampaignQueries.contestants(campaignId));
  const meta = { invalidates, handlesErrors: true };
  const add = useMutation({ mutationFn: (rows: Partial<contestants.ContestantFields>[]) => contestants.addMyContestants(campaignId, rows), meta: { ...meta, success: (d: unknown) => ((d as unknown[]).length === 1 ? "Contestant added" : `${(d as unknown[]).length} contestants added`) } });
  const update = useMutation({ mutationFn: ({ id, data }: { id: Id; data: Partial<contestants.ContestantFields> }) => contestants.updateMyContestant(id, data), meta: { ...meta, success: "Contestant updated" } });
  const move = useMutation({ mutationFn: ({ id, step }: { id: Id; step: -1 | 1 }) => contestants.moveMyContestant(id, step), meta });
  const remove = useMutation({ mutationFn: (id: Id) => contestants.deleteMyContestant(id), meta: { ...meta, success: "Contestant removed" } });
  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    add: add.mutateAsync,
    update: (id: Id, data: Partial<contestants.ContestantFields>) => update.mutateAsync({ id, data }),
    move: (id: Id, step: -1 | 1) => move.mutateAsync({ id, step }),
    remove: remove.mutateAsync,
    busy: add.isPending || update.isPending || move.isPending || remove.isPending,
  };
}
