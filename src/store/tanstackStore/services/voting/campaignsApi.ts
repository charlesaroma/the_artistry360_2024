/* Voting Campaigns Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import type { Participant } from "../types";
import { allCampaigns, pastCampaigns } from "@/data/votingCampaigns";
import { getParticipants } from "@/data/votingParticipants";

export function listCampaigns({ signal }: RequestOptions = {}) {
  return mockApi(() => allCampaigns, 250, signal);
}

export function listPastCampaigns({ signal }: RequestOptions = {}) {
  return mockApi(() => pastCampaigns, 250, signal);
}

/** A campaign with its contestants, leaderboard order. */
export function getCampaign(id: Id, { signal }: RequestOptions = {}) {
  return mockApi(() => {
    const campaign = allCampaigns.find((c) => c.id === id);
    if (!campaign) throw new ApiError("Campaign not found.", 404);
    const participants = [...(getParticipants(id) as Participant[])].sort((a, b) => b.votes - a.votes);
    return { campaign, participants };
  }, 250, signal);
}
