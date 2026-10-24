/* Site Voting Queries */
import { queryOptions, skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { becomeVipVoter, buyVotes, castFreeVote, getCampaign, getPaymentOrder, getVipStatus, listCampaigns, nextFreeVoteAt } from "../../services/voting/campaignsApi";
import { useMockApi } from "../../services/api/config";

// Read from this browser in demo mode; live, from `GET voting/campaigns/:id/me`.
export { nextFreeVoteAt, getVipStatus };
import { siteRoot } from "../keys";

export const campaignQueries = {
  all: () => [...siteRoot, "campaigns"] as const,
  list: () =>
    queryOptions({
      queryKey: [...campaignQueries.all(), "list"] as const,
      queryFn: ({ signal }) => listCampaigns({ signal }),
      meta: { label: "campaigns" },
    }),
  detail: (id: string | undefined) =>
    queryOptions({
      queryKey: [...campaignQueries.all(), "detail", id] as const,
      queryFn: id ? ({ signal }) => getCampaign(id, { signal }) : skipToken,
      retry: false,
      meta: { label: "this campaign" },
    }),
};

/**
 * Demo mode only: the campaign page may take `?payment=success&votes=…` at
 * its word. Against the API it never does; it checks the order instead
 * (`usePaymentReturn`).
 */
export const trustsPaymentReturnParams = useMockApi;

// Every 3 s for up to 2 minutes; after that the page says PesaPal hasn't confirmed yet.
const PAYMENT_CHECKS = 40;

/**
 * The order PesaPal just sent the payer back with, checked until it settles.
 * Off in demo mode, and when there's no reference.
 */
export function usePaymentReturn(reference: string | null | undefined) {
  const queryKey = [...siteRoot, "payments", reference] as const;
  const query = useQuery({
    queryKey,
    queryFn: reference && !useMockApi ? ({ signal }) => getPaymentOrder(reference, { signal }) : skipToken,
    staleTime: 0,
    gcTime: 0,
    retry: 2,
    refetchInterval: (q) => (q.state.data?.status === "pending" && q.state.dataUpdateCount < PAYMENT_CHECKS ? 3000 : false),
    meta: { label: "your payment" },
  });
  // How many answers have come back; each one re-renders, so this stays current.
  const checks = useQueryClient().getQueryState(queryKey)?.dataUpdateCount ?? 0;
  const pending = !query.data || query.data.status === "pending";
  return {
    order: query.data,
    checking: Boolean(reference) && !useMockApi && !query.isError && pending && checks < PAYMENT_CHECKS,
    gaveUp: pending && checks >= PAYMENT_CHECKS,
    notFound: query.isError,
  };
}

/** The free/daily vote, bought votes, and VIP upgrades. Each refreshes the leaderboard and totals. */
export function useVoting() {
  const meta = { invalidates: [campaignQueries.all()], handlesErrors: true };
  const free = useMutation({ mutationFn: castFreeVote, meta });
  const buy = useMutation({ mutationFn: buyVotes, meta });
  const vip = useMutation({ mutationFn: becomeVipVoter, meta });
  return {
    castFreeVote: free.mutateAsync,
    buyVotes: buy.mutateAsync,
    becomeVipVoter: vip.mutateAsync,
    voting: free.isPending,
    buying: buy.isPending,
    upgradingVip: vip.isPending,
  };
}
