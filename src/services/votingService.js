import apiClient from "./apiClient";

// ─── Voting Campaigns ───

export const getAllCampaigns = () => apiClient("/voting/campaigns");

export const getCampaignById = (id) => apiClient(`/voting/campaigns/${id}`);

export const createCampaign = (campaignData) =>
  apiClient("/voting/campaigns", {
    method: "POST",
    body: JSON.stringify(campaignData),
  });

export const updateCampaign = (id, campaignData) =>
  apiClient(`/voting/campaigns/${id}`, {
    method: "PUT",
    body: JSON.stringify(campaignData),
  });

export const deleteCampaign = (id) =>
  apiClient(`/voting/campaigns/${id}`, {
    method: "DELETE",
  });

// ─── Voting Actions ───

export const getCampaignLeaderboard = (campaignId) =>
  apiClient(`/voting/campaigns/${campaignId}/leaderboard`);

export const castFreeVote = (campaignId, talentId) =>
  apiClient(`/voting/campaigns/${campaignId}/vote`, {
    method: "POST",
    body: JSON.stringify({ talentId }),
  });

export const purchasePremiumVotes = (campaignId, talentId, tierId) =>
  apiClient(`/voting/campaigns/${campaignId}/premium-vote`, {
    method: "POST",
    body: JSON.stringify({ talentId, tierId }),
  });
