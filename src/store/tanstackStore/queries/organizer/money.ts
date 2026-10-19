/* Organiser Money Queries */
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import * as payouts from "../../services/organizer/payoutsApi";
import * as results from "../../services/organizer/resultsApi";
import { organizerRoot } from "../keys";

export const organizerMoneyQueries = {
  payments: () => queryOptions({ queryKey: [...organizerRoot, "payments"] as const, queryFn: ({ signal }) => results.listMyPayments({ signal }), meta: { label: "payments" } }),
  payouts: () => queryOptions({ queryKey: [...organizerRoot, "payouts"] as const, queryFn: ({ signal }) => payouts.getMyPayouts({ signal }), meta: { label: "payouts" } }),
};

export const useMyPayments = () => useQuery(organizerMoneyQueries.payments());
export const useMyPayouts = () => useQuery(organizerMoneyQueries.payouts());

export function useRequestPayout() {
  const m = useMutation({
    mutationFn: payouts.requestPayout,
    meta: { invalidates: [[...organizerRoot, "payouts"]], handlesErrors: true, success: "Payout requested. The Artistry360 team will pay it and let you know." },
  });
  return { request: m.mutateAsync, busy: m.isPending };
}
