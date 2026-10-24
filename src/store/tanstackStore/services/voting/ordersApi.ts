/* Vote Orders Service (Studio, realm: admin) */
// Every payment for votes and VIP packages, newest first, with the campaign
// and contestant it was for. Live: `GET payments/orders?module=voting`,
// written by PesaPal's IPN webhook only (docs/10-voting.md).
import { mockApi } from "../api/mock";
import { useMockApi } from "../api/config";
import type { RequestOptions } from "../api/types";
import type { VoteOrderRow } from "../types";
import { campaignStore, contestantStore, orderStore } from "./votingStore";

// Against the API there are no payments until PesaPal lands (build step 3), so the list is empty, not the demo's.
export const listVoteOrders = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? Promise.resolve<VoteOrderRow[]>([]) : mockApi((): VoteOrderRow[] => {
    const titles = new Map(campaignStore.list().map((c) => [c.id, c.title]));
    const names = new Map(contestantStore.list().map((c) => [c.id, c.fullName]));
    return orderStore
      .list()
      .map((o) => ({ ...o, campaignTitle: titles.get(o.campaignId) ?? "Deleted campaign", contestantName: o.participantId ? names.get(o.participantId) ?? "Removed contestant" : "" }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, 250, signal);
