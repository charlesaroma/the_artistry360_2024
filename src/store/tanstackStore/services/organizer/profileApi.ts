/* Organiser Profile (realm: organizer) */
// The organisation as voters see it (name shown on campaign cards, logo,
// contact), and the organiser's password. The organisation's name is set by
// the Studio (it's on the agreement); the rest is theirs to keep current.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import type { Organizer } from "../types";
import { isImage } from "../voting/studioCampaignsApi";
import { organizerStore, requireOrganizer, toPublicOrganizer } from "./organizerStore";

const PROFILE = ["contactName", "phone", "logo"] as const;
export type ProfileInput = Partial<Pick<Organizer, (typeof PROFILE)[number]>>;

/** Without the invite: an accepted invite is history, not something to show. */
const mine = (o: ReturnType<typeof requireOrganizer>) => ({ ...toPublicOrganizer(o), invite: null });

const org = { realm: "organizer" as const };
const portal = (path: string) => `${routes.organizerPortal}/${path}`;

export const getMyProfile = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<Organizer>(portal("me"), { ...org, signal }) : mockApi(() => mine(requireOrganizer()), 150, signal);

export const updateMyProfile = (data: ProfileInput) =>
  !useMockApi ? http.patch<Organizer>(portal("me"), data, org) : mockApi(() => {
    const me = requireOrganizer();
    const patch = Object.fromEntries(PROFILE.filter((k) => data[k] !== undefined).map((k) => [k, String(data[k]).trim()])) as ProfileInput;
    if (patch.contactName === "") throw new ApiError("Enter a contact name.", 422);
    if (patch.logo !== undefined && !isImage(patch.logo)) throw new ApiError("The logo must be an upload or an https:// link.", 422);
    // A campaign without its own logo shows this one (votingStore.toPublic).
    return mine(organizerStore.update(me.id, patch)!);
  });

/** Live: `POST organizer/me/password`; signs out other sessions. */
export const changeMyPassword = ({ current, next }: { current: string; next: string }) =>
  !useMockApi ? http.post<null>(portal("me/password"), { current, next }, org).then(() => undefined) : mockApi(() => {
    const me = requireOrganizer();
    if (me.password !== current) throw new ApiError("Your current password isn't right.", 403);
    if (String(next).length < 8) throw new ApiError("Use at least 8 characters.", 422);
    if (next === current) throw new ApiError("Choose a password different from your current one.", 422);
    organizerStore.update(me.id, { password: next });
  }, 400);
