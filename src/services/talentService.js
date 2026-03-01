import apiClient from "./apiClient";

// ─── Talent / Profiles ───

export const getAllTalent = () => apiClient("/talent");

export const getTalentById = (id) => apiClient(`/talent/${id}`);

export const createTalent = (talentData) =>
  apiClient("/talent", {
    method: "POST",
    body: JSON.stringify(talentData),
  });

export const updateTalent = (id, talentData) =>
  apiClient(`/talent/${id}`, {
    method: "PUT",
    body: JSON.stringify(talentData),
  });

export const deleteTalent = (id) =>
  apiClient(`/talent/${id}`, {
    method: "DELETE",
  });
