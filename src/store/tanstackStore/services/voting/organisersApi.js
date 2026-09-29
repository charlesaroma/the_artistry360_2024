/* Campaign Organisers Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";

/**
 * Organiser sign-up. Every organiser is approved by hand in the Studio before
 * they can run a campaign (MOU 3B), so a submission is only ever `pending`.
 */
export function applyAsOrganiser(payload) {
  return mockApi(() => {
    if (!payload?.email?.trim()) throw new ApiError("An email address is required.", 422);
    return { status: "pending", id: `org_${Date.now().toString(36)}` };
  }, 600);
}
