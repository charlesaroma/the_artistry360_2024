/* Site Voting Queries */
import { useEffect } from "react";
import { queryOptions, skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { becomeVipVoter, buyVotes, castFreeVote, getCampaign, getMyVote, getPaymentOrder, listCampaigns, payRegistration, setVipContestant } from "../../services/voting/campaignsApi";
import { useMockApi } from "../../services/api/config";

/** The registration fee and audition videos are on (docs/21); off against the live API until the server has them. */
export { votingRegistration } from "../../services/api/config";
import { memberRoot, siteRoot } from "../keys";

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

// Every 3 s for up to 2 minutes after a return; after that the page says PesaPal hasn't confirmed yet.
const PAYMENT_CHECKS = 40;

/**
 * An order checked every 3 s until it settles: the one PesaPal just sent the
 * payer back with, or the one being paid in the PesaPal window (which waits
 * longer: approving mobile money on a phone takes a while). Off in demo
 * mode, and when there's no reference. `recheck` asks again at once.
 */
export function usePaymentReturn(reference: string | null | undefined, { maxChecks = PAYMENT_CHECKS } = {}) {
  const queryKey = [...siteRoot, "payments", reference] as const;
  const query = useQuery({
    queryKey,
    queryFn: reference && !useMockApi ? ({ signal }) => getPaymentOrder(reference, { signal }) : skipToken,
    staleTime: 0,
    gcTime: 0,
    retry: 2,
    refetchInterval: (q) => (q.state.data?.status === "pending" && q.state.dataUpdateCount < maxChecks ? 3000 : false),
    meta: { label: "your payment" },
  });
  // How many answers have come back; each one re-renders, so this stays current.
  const checks = useQueryClient().getQueryState(queryKey)?.dataUpdateCount ?? 0;
  const pending = !query.data || query.data.status === "pending";
  return {
    order: query.data,
    checking: Boolean(reference) && !useMockApi && !query.isError && pending && checks < maxChecks,
    gaveUp: pending && checks >= maxChecks,
    notFound: query.isError,
    recheck: query.refetch,
  };
}

const myVoteKey = (voterId: string | undefined, campaignId: string) => [...memberRoot(voterId ?? "none"), "vote", campaignId] as const;

/**
 * The signed-in voter's standing in a campaign: when their next free vote
 * opens (a Date, or null when it's open now), and VIP. Nothing to ask while
 * signed out.
 */
export const myVoteQuery = (voterId: string | undefined, campaignId: string) =>
  queryOptions({
    queryKey: myVoteKey(voterId, campaignId),
    queryFn: voterId ? ({ signal }) => getMyVote(voterId, campaignId, { signal }) : skipToken,
    staleTime: 30_000,
    meta: { label: "your vote" },
  });

export function useMyVote(voterId: string | undefined, campaignId: string) {
  const query = useQuery(myVoteQuery(voterId, campaignId));
  const next = query.data?.nextFreeVoteAt ? new Date(query.data.nextFreeVoteAt) : null;
  return {
    // The time passing while the window is open reopens the vote.
    freeVoteOpensAt: next && next > new Date() ? next : null,
    vipStatus: { isVip: Boolean(query.data?.isVip), dailyVotes: query.data?.dailyVotes ?? 1, ticketCode: query.data?.ticketCode, pass: query.data?.vip ?? null },
    loading: Boolean(voterId) && query.isPending,
  };
}

// The PesaPal window waits up to 10 minutes: long enough to approve mobile money on a phone.
const WINDOW_CHECKS = 200;

/**
 * The order being paid in the PesaPal window, checked until PesaPal settles
 * it. When it completes, the leaderboard and the voter's own standing (a new
 * VIP pass) are refreshed.
 */
export function useCheckoutWindow(reference: string | null | undefined) {
  const payment = usePaymentReturn(reference, { maxChecks: WINDOW_CHECKS });
  const queryClient = useQueryClient();
  const status = payment.order?.status;
  useEffect(() => {
    if (status !== "completed") return;
    queryClient.invalidateQueries({ queryKey: campaignQueries.all() });
    queryClient.invalidateQueries({ queryKey: ["member"] });
  }, [status, queryClient]);
  return payment;
}

/**
 * The free/daily vote, bought votes, VIP upgrades, and where a VIP pass's
 * automatic votes go. Each refreshes the leaderboard, the totals and the
 * voter's own standing.
 */
export function useVoting() {
  const meta = { invalidates: [campaignQueries.all(), ["member"]], handlesErrors: true };
  const free = useMutation({ mutationFn: castFreeVote, meta });
  const buy = useMutation({ mutationFn: buyVotes, meta });
  const vip = useMutation({ mutationFn: becomeVipVoter, meta });
  const registration = useMutation({ mutationFn: payRegistration, meta });
  const recipient = useMutation({ mutationFn: setVipContestant, meta: { invalidates: [["member"]], handlesErrors: true } });
  return {
    castFreeVote: free.mutateAsync,
    buyVotes: buy.mutateAsync,
    becomeVipVoter: vip.mutateAsync,
    setVipContestant: recipient.mutateAsync,
    payRegistration: registration.mutateAsync,
    voting: free.isPending,
    buying: buy.isPending,
    upgradingVip: vip.isPending,
    switchingVip: recipient.isPending,
    payingRegistration: registration.isPending,
  };
}
