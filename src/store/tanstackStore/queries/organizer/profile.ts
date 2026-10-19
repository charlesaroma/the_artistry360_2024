/* Organiser Profile Queries */
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import { getInvite } from "../../services/auth/authApi";
import * as profile from "../../services/organizer/profileApi";
import { organizerRoot } from "../keys";
import { campaignQueries as publicCampaigns } from "../site/voting";

export const organizerProfileQueries = {
  me: () => queryOptions({ queryKey: [...organizerRoot, "profile"] as const, queryFn: ({ signal }) => profile.getMyProfile({ signal }), meta: { label: "your profile" } }),
};

export const useMyProfile = () => useQuery(organizerProfileQueries.me());

export function useUpdateMyProfile() {
  const m = useMutation({
    mutationFn: profile.updateMyProfile,
    // The logo shows on campaigns that haven't set their own.
    meta: { invalidates: [organizerRoot, publicCampaigns.all()], handlesErrors: true, success: "Profile saved" },
  });
  return { save: m.mutateAsync, busy: m.isPending };
}

export function useChangeMyPassword() {
  const m = useMutation({ mutationFn: profile.changeMyPassword, meta: { handlesErrors: true, success: "Password changed" } });
  return { change: m.mutateAsync, busy: m.isPending };
}

/** Who an invite link is for (signed out), so the page can greet them. */
export const useInvite = (token: string) =>
  useQuery({ queryKey: ["invite", token], queryFn: () => getInvite(token), retry: false, staleTime: 0, gcTime: 0, meta: { label: "your invite" } });
