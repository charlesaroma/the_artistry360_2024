/* Studio Settings Queries */
import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import * as api from "../../services/studio/settingsApi";
import { getStaffLink } from "../../services/auth/authApi";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";

export type { IssuedLink, NotificationSettings, StudioSession, TeamMember } from "../../services/studio/settingsApi";

export const settingsQueries = {
  all: () => [...adminRoot, "settings"] as const,
  sessions: () =>
    queryOptions({ queryKey: [...settingsQueries.all(), "sessions"] as const, queryFn: ({ signal }) => api.listSessions({ signal }), meta: { label: "your devices" } }),
  notifications: () =>
    queryOptions({ queryKey: [...settingsQueries.all(), "notifications"] as const, queryFn: ({ signal }) => api.getNotifications({ signal }), meta: { label: "your emails" } }),
  team: () => queryOptions({ queryKey: [...settingsQueries.all(), "team"] as const, queryFn: ({ signal }) => api.listTeam({ signal }), meta: { label: "the team" } }),
};

const sessions = settingsQueries.sessions().queryKey;
const team = settingsQueries.team().queryKey;

/** Errors show in the form that sent them (field errors included), so these handle their own. */
export const useUpdateProfile = () => useMutation({ mutationFn: api.updateProfile, meta: { handlesErrors: true, invalidates: [team] } });
export const useChangePassword = () => useMutation({ mutationFn: api.changePassword, meta: { handlesErrors: true, invalidates: [sessions] } });
export const useEndSession = () => useMutation({ mutationFn: (id: Id) => api.endSession(id), meta: { invalidates: [sessions], success: "That device is signed out." } });
export const useEndOtherSessions = () =>
  useMutation({
    mutationFn: api.endOtherSessions,
    meta: { invalidates: [sessions], success: (r) => {
        const n = (r as { signedOutDevices: number }).signedOutDevices;
        return n === 1 ? "1 other device signed out." : `${n} other devices signed out.`;
      } },
  });
export const useSetNotifications = () =>
  useMutation({ mutationFn: api.setNotifications, meta: { invalidates: [settingsQueries.notifications().queryKey], success: "Email choices saved." } });

export const useInviteMember = () => useMutation({ mutationFn: api.inviteMember, meta: { handlesErrors: true, invalidates: [team] } });
export const useSendLink = () => useMutation({ mutationFn: (id: Id) => api.sendLink(id), meta: { invalidates: [team] } });
export const useUpdateMember = () =>
  useMutation({ mutationFn: ({ id, ...changes }: { id: Id; role?: string; status?: "active" | "suspended" }) => api.updateMember(id, changes), meta: { invalidates: [team], success: "Saved." } });
export const useRemoveInvite = () => useMutation({ mutationFn: (id: Id) => api.removeInvite(id), meta: { invalidates: [team], success: "Invite removed." } });

/** Who a set-password link is for (public: the person isn't signed in yet). Never cached. */
export const useStaffLink = (token: string) =>
  useQuery({ queryKey: ["staff-link", token], queryFn: () => getStaffLink(token), retry: false, staleTime: 0, gcTime: 0, meta: { label: "your link" } });
