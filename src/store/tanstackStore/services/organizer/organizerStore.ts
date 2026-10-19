/* Organiser Store (mock) */
// Partner accounts and their payout requests. Admins create organisers from an
// approved request (Studio › Voting › Organisers); the organiser accepts the
// invite and runs their campaigns from /organizer. Live, the API owns all of
// this (docs/19-organizer-dashboard.md); services only.
import { ApiError } from "../api/mock";
import { accessToken, clearAccessToken } from "../api/tokens";
import { createCollection } from "../store/collectionStore";
import type { Organizer, OrganizerUser, PayoutRequest } from "../types";
import { organizersSeed } from "@/data/organizers";
import { payoutRequestsSeed } from "@/data/payoutRequests";

/** With the demo `password` field, which never leaves the services. */
export type OrganizerRow = Organizer & { password: string };

export const organizerStore = createCollection<OrganizerRow>("organizers", organizersSeed as OrganizerRow[], { idPrefix: "org" });
export const payoutStore = createCollection<PayoutRequest>("payout-requests", payoutRequestsSeed as PayoutRequest[], { idPrefix: "pay" });

/** What the organiser's own session may know about itself: no password, no invite token. */
export const toUser = (o: Organizer): OrganizerUser => ({ id: o.id, orgName: o.orgName, contactName: o.contactName, email: o.email, role: "organizer" });
export const toPublicOrganizer = ({ password: _p, invite, ...o }: OrganizerRow): Organizer => ({ ...o, invite: invite && { ...invite } });

/**
 * The organiser behind this request, from the organizer token alone (as the
 * server reads its session). A missing, unknown or disabled account ends the
 * session: the token is cleared and the dashboard goes back to sign-in.
 */
export function requireOrganizer(): OrganizerRow {
  const token = accessToken("organizer");
  const id = token?.startsWith("mock.organizer.") ? token.split(".")[2] : null;
  const row = id ? organizerStore.get(id) : null;
  if (!row || row.status !== "active") {
    clearAccessToken("organizer");
    throw new ApiError(row?.status === "disabled" ? "Your access has been turned off. Contact The Artistry360 team." : "Please sign in again.", 401);
  }
  return row;
}
