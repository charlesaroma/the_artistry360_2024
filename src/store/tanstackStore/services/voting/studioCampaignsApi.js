/* Voting Campaigns Service (Studio) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { votingCampaigns, votingGlobalStats } from "@/data/studioCampaigns";

const campaigns = createCollection("campaigns", votingCampaigns, { idPrefix: "camp" });

export const listStudioCampaigns = () => mockApi(campaigns.list);
export const getVotingStats = () => mockApi(() => votingGlobalStats);
export const createStudioCampaign = (data) => mockApi(() => campaigns.create(data));
export const updateStudioCampaign = (id, data) => mockApi(() => campaigns.update(id, data));
