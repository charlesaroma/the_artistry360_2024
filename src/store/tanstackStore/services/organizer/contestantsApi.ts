/* Organiser Contestants Service (realm: organizer) */
// The people on a partner's leaderboard: add (one at a time or in bulk), edit,
// reorder and remove. Same rules as the Studio: names required, photos are
// uploads or https links, a contestant with votes can't be removed.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Contestant } from "../types";
import { checkContestant } from "../voting/studioCampaignsApi";
import { contestantStore, standings } from "../voting/votingStore";
import { ownedCampaign } from "./ownership";

export type ContestantFields = Pick<Contestant, "fullName" | "photo" | "bio">;
const MAX_BULK = 200;

const byNumber = (campaignId: Id) => standings(campaignId).sort((a, b) => a.number - b.number);
const clean = (d: Partial<ContestantFields>) => ({
  ...(d.fullName !== undefined && { fullName: d.fullName.trim() }),
  ...(d.photo !== undefined && { photo: d.photo }),
  ...(d.bio !== undefined && { bio: d.bio.trim().slice(0, 400) }),
});

function ownedContestant(id: Id) {
  const row = contestantStore.get(id);
  if (!row) throw new ApiError("Contestant not found.", 404);
  ownedCampaign(row.campaignId);
  return row;
}

const org = { realm: "organizer" as const };
const portal = (path: string) => `${routes.organizerPortal}/${path}`;

export const listMyContestants = (campaignId: Id, { signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Contestant>(portal(`campaigns/${campaignId}/contestants`), { ...org, signal }) : mockApi(() => {
    ownedCampaign(campaignId);
    return byNumber(campaignId);
  }, 150, signal);

/** One or many (a pasted list or CSV): checked first, so a bad row adds nothing. */
export const addMyContestants = (campaignId: Id, rows: Partial<ContestantFields>[]) =>
  !useMockApi ? http.post<Contestant[]>(portal(`campaigns/${campaignId}/contestants`), { rows }, org) : mockApi(() => {
    ownedCampaign(campaignId);
    if (!rows.length) throw new ApiError("Add at least one contestant.", 422);
    if (rows.length > MAX_BULK) throw new ApiError(`Add up to ${MAX_BULK} at a time.`, 422);
    const cleaned = rows.map((r) => ({ fullName: "", photo: "", bio: "", ...clean(r) }));
    cleaned.forEach((r, i) => {
      if (!r.fullName) throw new ApiError(rows.length > 1 ? `Row ${i + 1} has no name.` : "Enter the contestant's name.", 422);
      checkContestant(r);
    });
    let next = Math.max(0, ...standings(campaignId).map((c) => c.number));
    return cleaned.map((r) => contestantStore.create({ ...r, campaignId, number: ++next, votes: 0 }));
  }, 300);

export const updateMyContestant = (id: Id, data: Partial<ContestantFields>) =>
  !useMockApi ? http.patch<Contestant>(portal(`contestants/${id}`), data, org) : mockApi(() => {
    ownedContestant(id);
    const patch = clean(data);
    if (patch.fullName === "") throw new ApiError("Enter the contestant's name.", 422);
    checkContestant(patch);
    return contestantStore.update(id, patch);
  });

/** Swap numbers with the neighbour above (-1) or below (+1); the ballot order follows. */
export const moveMyContestant = (id: Id, step: -1 | 1) =>
  !useMockApi ? http.post<Contestant[]>(portal(`contestants/${id}/move`), { step }, org) : mockApi(() => {
    const row = ownedContestant(id);
    const list = byNumber(row.campaignId);
    const i = list.findIndex((c) => c.id === id);
    const other = list[i + step];
    if (!other) return list;
    contestantStore.update(row.id, { number: other.number });
    contestantStore.update(other.id, { number: row.number });
    return byNumber(row.campaignId);
  }, 100);

export const deleteMyContestant = (id: Id) =>
  !useMockApi ? http.del(portal(`contestants/${id}`), org) : mockApi(() => {
    const row = ownedContestant(id);
    const counted = standings(row.campaignId).find((c) => c.id === id)?.votes ?? 0;
    if (counted > 0) throw new ApiError("This contestant has votes, so they can't be removed.", 409);
    contestantStore.remove(id);
  });
