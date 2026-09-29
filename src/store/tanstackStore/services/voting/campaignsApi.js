/* Voting Campaigns Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { allCampaigns, pastCampaigns } from "@/data/votingCampaigns";
import { getParticipants } from "@/data/votingParticipants";

export function listCampaigns() {
  return mockApi(() => allCampaigns);
}

export function listPastCampaigns() {
  return mockApi(() => pastCampaigns);
}

/** A campaign with its contestants, leaderboard order. */
export function getCampaign(id) {
  return mockApi(() => {
    const campaign = allCampaigns.find((c) => c.id === id);
    if (!campaign) throw new ApiError("Campaign not found.", 404);
    const participants = [...getParticipants(id)].sort((a, b) => b.votes - a.votes);
    return { campaign, participants };
  });
}
