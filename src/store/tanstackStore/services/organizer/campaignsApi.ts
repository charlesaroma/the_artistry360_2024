/* Organiser Campaigns Service (realm: organizer) */
// A partner's own campaigns: what they set up here is what /voting shows.
// They edit the content (title, banner, logo, dates before voting opens,
// prize, rules) and publish themselves; prices, the featured slot and taking
// a campaign down stay with the Studio. The rules are the Studio's own
// (checkCampaign), so both sides agree. Live: `organizer/campaigns…`.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Campaign, StudioCampaign } from "../types";
import { MIN_CONTESTANTS, checkCampaign, isImage } from "../voting/studioCampaignsApi";
import { campaignStore, phaseOf, standings, toStudio } from "../voting/votingStore";
import { requireOrganizer } from "./organizerStore";
import { myCampaigns, ownedCampaign } from "./ownership";

/** What an organiser may change. Never prices, VIP, featured, badge or totals. */
const EDITABLE = ["title", "description", "category", "image", "logo", "prize", "rules", "startDate", "endDate", "startTime", "endTime"] as const;
export type OrganizerCampaignInput = Partial<Pick<Campaign, (typeof EDITABLE)[number]>>;

const isDay = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

export interface SetupChecklist {
  details: boolean;
  banner: boolean;
  dates: boolean;
  contestants: boolean;
  photos: boolean;
}
export type OrganizerCampaign = StudioCampaign & { checklist: SetupChecklist; ready: boolean };

/** The steps to a publishable campaign, for the setup checklist. */
function withChecklist(c: Campaign): OrganizerCampaign {
  const board = standings(c.id);
  const checklist = {
    details: Boolean(c.title?.trim() && c.description?.trim()),
    banner: Boolean(c.image),
    dates: isDay(c.startDate) && isDay(c.endDate),
    contestants: board.length >= MIN_CONTESTANTS,
    photos: board.length > 0 && board.every((p) => Boolean(p.photo)),
  };
  return { ...toStudio(c), checklist, ready: Object.values(checklist).every(Boolean) };
}

const org = { realm: "organizer" as const };
const portal = (path: string) => `${routes.organizerPortal}/${path}`;

export const listMyCampaigns = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<OrganizerCampaign>(portal("campaigns"), { ...org, signal }) : mockApi(() => myCampaigns(requireOrganizer()).map(withChecklist).sort((a, b) => (b.startDate || "9").localeCompare(a.startDate || "9")), 200, signal);

export const getMyCampaign = (id: Id, { signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<OrganizerCampaign>(portal(`campaigns/${id}`), { ...org, signal }) : mockApi(() => withChecklist(ownedCampaign(id).campaign), 150, signal);

export const updateMyCampaign = (id: Id, data: OrganizerCampaignInput) =>
  !useMockApi ? http.patch<OrganizerCampaign>(portal(`campaigns/${id}`), data, org) : mockApi(() => {
    const { me, campaign } = ownedCampaign(id);
    const patch = Object.fromEntries(EDITABLE.filter((k) => data[k] !== undefined).map((k) => [k, typeof data[k] === "string" ? String(data[k]).trim() : data[k]])) as OrganizerCampaignInput;
    const datesChange = (["startDate", "endDate", "startTime", "endTime"] as const).some((k) => patch[k] !== undefined && (patch[k] || null) !== (campaign[k] || null));
    if (datesChange && campaign.publishStatus === "published" && phaseOf(campaign) !== "upcoming") {
      throw new ApiError("Voting has opened, so the dates are fixed. Ask The Artistry360 team if they must change.", 409, { code: "dates_locked" });
    }
    if (patch.logo !== undefined && !isImage(patch.logo)) throw new ApiError("The logo must be an upload or an https:// link.", 422);
    if ((patch.prize?.length ?? 0) > 300) throw new ApiError("Keep the prize to 300 characters.", 422);
    if ((patch.rules?.length ?? 0) > 2000) throw new ApiError("Keep the rules to 2,000 characters.", 422);
    checkCampaign(patch, campaign);
    // The card always names the organiser as their organisation.
    return withChecklist(campaignStore.update(id, { ...patch, organizer: me.orgName, organizerBadge: "verified" })!);
  });

/**
 * Publish (it shows on /voting) or take it back to draft. A campaign the
 * Studio took down stays down; once voting has opened it can't be pulled
 * back, so votes and payments are never hidden.
 */
export const setMyCampaignPublished = (id: Id, published: boolean) =>
  !useMockApi ? http.post<OrganizerCampaign>(portal(`campaigns/${id}/publish`), { published }, org) : mockApi(() => {
    const { campaign } = ownedCampaign(id);
    if (campaign.takenDown) throw new ApiError(`The Artistry360 team took this campaign down: ${campaign.takenDown.reason}`, 409, { code: "taken_down" });
    if (!published && campaign.publishStatus === "published" && phaseOf(campaign) !== "upcoming") {
      throw new ApiError("Voting has opened, so the campaign stays live. Ask The Artistry360 team to end it early.", 409, { code: "live_locked" });
    }
    const patch = { publishStatus: published ? ("published" as const) : ("draft" as const) };
    if (published) {
      const board = standings(id);
      if (!campaign.image) throw new ApiError("Add a banner image before publishing.", 409, { code: "no_banner" });
      if (board.some((p) => !p.photo)) throw new ApiError("Every contestant needs a photo before publishing.", 409, { code: "missing_photos" });
    }
    checkCampaign(patch, campaign);
    return withChecklist(campaignStore.update(id, patch)!);
  });
