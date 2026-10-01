/* Studio Voting Queries */
import { queryOptions } from "@tanstack/react-query";

import * as campaigns from "../../services/voting/studioCampaignsApi";
import * as organisers from "../../services/voting/organisersApi";
import type { OrganiserRequest, StudioCampaign } from "../../services/types";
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

export const organiserRequestQueries = collectionQueries<OrganiserRequest>("organiser-requests", organisers.listOrganiserRequests, { label: "organiser requests" });
export const organiserRequestsResource: CollectionResource<OrganiserRequest, never, Partial<OrganiserRequest>> = {
  queries: organiserRequestQueries,
  update: organisers.updateOrganiserRequest,
};
