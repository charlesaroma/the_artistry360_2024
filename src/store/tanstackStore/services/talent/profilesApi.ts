/* Profiles Service */
// Public talent profiles. Only first name and talent ID are public (PRD 3.1).
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { profilesData } from "@/data/profiles";

export function listProfiles({ signal }: RequestOptions = {}) {
  return mockApi(() => profilesData, 250, signal);
}

export function getProfile(id: Id, { signal }: RequestOptions = {}) {
  return mockApi(() => {
    const profile = profilesData.find((p) => p.id === id);
    if (!profile) throw new ApiError("Profile not found.", 404);
    return profile;
  }, 250, signal);
}
