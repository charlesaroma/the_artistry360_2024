/* Voting Campaigns Service (Studio, realm: admin) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { StudioCampaign } from "../types";
import { votingCampaigns, votingGlobalStats } from "@/data/studioCampaigns";

const campaigns = createCollection<StudioCampaign>("campaigns", votingCampaigns, { idPrefix: "camp" });

export const listStudioCampaigns = ({ signal }: RequestOptions = {}) => mockApi(campaigns.list, 250, signal);
export const getVotingStats = ({ signal }: RequestOptions = {}) => mockApi(() => votingGlobalStats, 250, signal);
export const createStudioCampaign = (data: NewRow<StudioCampaign>) => mockApi(() => campaigns.create(data));
export const updateStudioCampaign = (id: Id, data: Partial<StudioCampaign>) => mockApi(() => campaigns.update(id, data));
