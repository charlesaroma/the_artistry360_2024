/* Studio Voting Queries */
import { queryOptions } from "@tanstack/react-query";

import * as campaigns from "../../services/voting/studioCampaignsApi";
import type { StudioCampaign } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import { adminRoot } from "../keys";
import { collectionQueries, type CollectionResource } from "./collection";

export const campaignQueries = {
  ...collectionQueries<StudioCampaign>("campaigns", campaigns.listStudioCampaigns, { label: "campaigns" }),
  stats: () =>
    queryOptions({
      queryKey: [...adminRoot, "voting-stats"] as const,
      queryFn: ({ signal }) => campaigns.getVotingStats({ signal }),
      meta: { label: "voting stats" },
    }),
};
export const campaignsResource: CollectionResource<StudioCampaign, NewRow<StudioCampaign>, Partial<StudioCampaign>> = {
  queries: campaignQueries,
  create: campaigns.createStudioCampaign,
  update: campaigns.updateStudioCampaign,
};
