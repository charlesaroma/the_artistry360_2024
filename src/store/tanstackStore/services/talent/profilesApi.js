/* Profiles Service */
// Public talent profiles. Only first name and talent ID are public (PRD 3.1).
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { profilesData } from "@/data/profiles";

export function listProfiles() {
  return mockApi(() => profilesData);
}

export function getProfile(id) {
  return mockApi(() => {
    const profile = profilesData.find((p) => p.id === id);
    if (!profile) throw new ApiError("Profile not found.", 404);
    return profile;
  });
}
