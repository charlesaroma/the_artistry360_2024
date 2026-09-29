/* Site Voting Queries */
import { queryOptions, skipToken } from "@tanstack/react-query";

import { getCampaign, listCampaigns, listPastCampaigns } from "../../services/voting/campaignsApi";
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
