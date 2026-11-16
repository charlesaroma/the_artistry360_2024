/* Vote Orders Service (Studio, realm: admin) */
// Every payment for votes and VIP packages, newest first, with the campaign
// and contestant it was for. Live: `GET payments/orders?module=voting`,
// written by PesaPal's IPN webhook only (docs/10-voting.md).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import type { VoteOrderRow } from "../types";
import { campaignStore, contestantStore, orderStore } from "./votingStore";

// Live: Finance (or a Super Admin) only.
export const listVoteOrders = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<VoteOrderRow>(routes.paymentOrders, { realm: "admin", params: { module: "voting" }, signal }) : mockApi((): VoteOrderRow[] => {
    const titles = new Map(campaignStore.list().map((c) => [c.id, c.title]));
    const names = new Map(contestantStore.list().map((c) => [c.id, c.fullName]));
    return orderStore
      .list()
      .map((o) => ({ ...o, campaignTitle: titles.get(o.campaignId) ?? "Deleted campaign", contestantName: o.participantId ? names.get(o.participantId) ?? "Removed contestant" : "" }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, 250, signal);

/**
 * The Transactions Check: asks PesaPal about one payment now and applies its
 * answer (a paid one completes, adding its votes, plan or rental). Voting and
 * streaming alike. Live: `POST payments/orders/:reference/check` (Finance).
 */
export interface PaymentCheck {
  reference: string;
  status: "pending" | "completed" | "failed" | "reversed";
  changed: boolean;
  message: string;
  /** PesaPal's own answer: INVALID, COMPLETED, FAILED, REVERSED or ERROR, and its reason. */
  pesapal?: { status: string; note: string };
}

export const checkPayment = (reference: string) =>
  !useMockApi
    ? http.post<PaymentCheck>(`${routes.paymentOrders}/${encodeURIComponent(reference)}/check`, undefined, { realm: "admin" })
    : mockApi((): PaymentCheck => ({ reference, status: "pending", changed: false, message: "Demo mode: there's no PesaPal to ask." }), 600);
