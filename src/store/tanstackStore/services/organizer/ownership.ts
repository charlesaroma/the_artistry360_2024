/* Organiser Ownership */
// Every organiser read and write goes through here: the campaign must exist
// and belong to the signed-in organiser. The API makes the same check from
// its session; never trust an id from the page.
import { ApiError } from "../api/mock";
import type { Id } from "../api/types";
import type { Campaign } from "../types";
import { campaignStore } from "../voting/votingStore";
import { requireOrganizer, type OrganizerRow } from "./organizerStore";

export function ownedCampaign(id: Id): { me: OrganizerRow; campaign: Campaign } {
  const me = requireOrganizer();
  const campaign = campaignStore.get(id);
  if (!campaign) throw new ApiError("Campaign not found.", 404);
  if (campaign.organizerId !== me.id) throw new ApiError("This campaign isn't one of yours.", 403);
  return { me, campaign };
}

export const myCampaigns = (me: OrganizerRow) => campaignStore.list().filter((c) => c.organizerId === me.id);
