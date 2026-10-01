/* Site Voting Queries */
import { queryOptions, skipToken, useMutation } from "@tanstack/react-query";

import { buyVotes, castFreeVote, getCampaign, listCampaigns, listPastCampaigns, nextFreeVoteAt } from "../../services/voting/campaignsApi";

// Read from this browser in demo mode; live, from `GET voting/campaigns/:id/me`.
export { nextFreeVoteAt };
import { siteRoot } from "../keys";

export const campaignQueries = {
  all: () => [...siteRoot, "campaigns"] as const,
  list: () =>
    queryOptions({
      queryKey: [...campaignQueries.all(), "list"] as const,
      queryFn: ({ signal }) => listCampaigns({ signal }),
      meta: { label: "campaigns" },
    }),
  past: () =>
    queryOptions({
      queryKey: [...campaignQueries.all(), "past"] as const,
      queryFn: ({ signal }) => listPastCampaigns({ signal }),
      meta: { label: "past campaigns" },
    }),
  detail: (id: string | undefined) =>
    queryOptions({
      queryKey: [...campaignQueries.all(), "detail", id] as const,
      queryFn: id ? ({ signal }) => getCampaign(id, { signal }) : skipToken,
      retry: false,
      meta: { label: "this campaign" },
    }),
};

/** The free vote and bought votes. Each refreshes the leaderboard and totals. */
export function useVoting() {
  const meta = { invalidates: [campaignQueries.all()], handlesErrors: true };
  const free = useMutation({ mutationFn: castFreeVote, meta });
  const buy = useMutation({ mutationFn: buyVotes, meta });
  return { castFreeVote: free.mutateAsync, buyVotes: buy.mutateAsync, voting: free.isPending, buying: buy.isPending };
}
