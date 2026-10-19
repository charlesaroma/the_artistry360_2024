/* Voting Campaigns Service (Studio, realm: admin) */
// The Studio's side of votingStore.ts: what it saves here is what /voting
// shows. The checks mirror the ones the API must make.
import { ApiError, mockApi } from "../api/mock";
import type { Id, RequestOptions } from "../api/types";
import type { Campaign, Contestant, VotingStats } from "../types";
import { campaignEndsAt } from "@/utils/voting";
import { campaignStore, contestantStore, orderStore, phaseOf, platformVotes, standings, toStudio } from "./votingStore";

export type CampaignInput = Omit<Campaign, "id" | "importedVotes" | "importedRevenueUGX" | "closedAt" | "winner"> & { winner?: string };
export type ContestantInput = Omit<Contestant, "id" | "votes" | "number"> & { number?: number };

export const MIN_CONTESTANTS = 2;
const RULE_FIELDS = ["votePriceUGX", "vipPriceUGX", "vipDailyVotes"] as const;
const isDay = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const isImage = (v: string) => v === "" || /^https:\/\//.test(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v);

/** The rules every campaign write meets, from the Studio or an organiser (the API makes the same checks). */
export function checkCampaign(data: Partial<Campaign>, current?: Campaign) {
  const next = { ...current, ...data } as Campaign;
  if (data.title !== undefined && !data.title.trim()) throw new ApiError("Give the campaign a title.", 422);
  // A draft may wait for its dates (an organiser's request rarely has them);
  // a published campaign needs both, in order.
  const publishing = next.publishStatus === "published";
  for (const d of [next.startDate, next.endDate]) {
    if ((publishing || d) && !isDay(d)) throw new ApiError("Set when voting opens and closes before publishing.", 422);
  }
  if (next.startDate && next.endDate && next.endDate < next.startDate) throw new ApiError("Voting must close on or after the day it opens.", 422);
  for (const k of RULE_FIELDS) {
    if (data[k] !== undefined && (!Number.isInteger(Number(data[k])) || Number(data[k]) < 1)) throw new ApiError("Prices and VIP votes must be whole numbers above 0.", 422);
  }
  if (data.image !== undefined && !isImage(data.image)) throw new ApiError("The cover must be an upload or an https:// link.", 422);
  // Fairness: once voting has opened, the price of a vote and what VIP gives can't change.
  if (current && phaseOf(current) !== "upcoming" && RULE_FIELDS.some((k) => data[k] !== undefined && Number(data[k]) !== current[k])) {
    throw new ApiError("Prices and VIP votes are locked once voting has opened.", 409, { code: "rules_locked" });
  }
  if (next.publishStatus === "published" && (!current || current.publishStatus !== "published")) {
    const count = current ? standings(current.id).length : 0;
    if (count < MIN_CONTESTANTS) throw new ApiError(`Add at least ${MIN_CONTESTANTS} contestants before publishing.`, 409, { code: "too_few_contestants" });
  }
}

const numbers = <T extends Partial<Campaign>>(data: T): T => {
  const out = { ...data };
  for (const k of RULE_FIELDS) if (out[k] !== undefined) (out as Record<string, unknown>)[k] = Number(out[k]);
  return out;
};

export const listStudioCampaigns = ({ signal }: RequestOptions = {}) =>
  mockApi(() => campaignStore.list().map((c) => toStudio(c)).sort((a, b) => b.startDate.localeCompare(a.startDate)), 250, signal);

export const getVotingStats = ({ signal }: RequestOptions = {}) =>
  mockApi((): VotingStats => {
    const all = campaignStore.list().map((c) => toStudio(c));
    const published = all.filter((c) => c.publishStatus === "published");
    return {
      totalVotes: all.reduce((sum, c) => sum + c.totalVotes, 0),
      contestants: contestantStore.list().length,
      revenueUGX: all.reduce((sum, c) => sum + c.revenueUGX, 0),
      live: published.filter((c) => c.status === "ongoing").length,
      upcoming: published.filter((c) => c.status === "upcoming").length,
      ended: published.filter((c) => c.status === "finished").length,
      drafts: all.length - published.length,
      pendingPayments: orderStore.list().filter((o) => o.status === "pending").length,
      endingSoon: published.filter((c) => c.status === "ongoing" && campaignEndsAt(c.endDate).getTime() - Date.now() < 48 * 3600_000).length,
    };
  }, 250, signal);

/** New campaigns start as drafts: they need contestants before they can go public. */
export const createStudioCampaign = (data: CampaignInput) =>
  mockApi(() => {
    const row = numbers({ ...data, title: data.title.trim(), publishStatus: "draft" as const });
    checkCampaign(row);
    return toStudio(campaignStore.create({ ...row, importedVotes: 0, importedRevenueUGX: 0, closedAt: null }));
  });

export const updateStudioCampaign = (id: Id, data: Partial<CampaignInput>) =>
  mockApi(() => {
    const current = campaignStore.get(id);
    if (!current) throw new ApiError("Campaign not found.", 404);
    const patch = numbers(data);
    checkCampaign(patch, current);
    return toStudio(campaignStore.update(id, patch)!);
  });

/** End voting now, or reopen a campaign ended early (if its end date hasn't passed). */
export const setCampaignClosed = (id: Id, closed: boolean) =>
  mockApi(() => {
    const current = campaignStore.get(id);
    if (!current) throw new ApiError("Campaign not found.", 404);
    return toStudio(campaignStore.update(id, { closedAt: closed ? new Date().toISOString() : null })!);
  });

/**
 * Take an organiser's campaign off /voting (it goes back to draft, and the
 * organiser sees the reason and can't republish), or put it back.
 */
export const takeDownCampaign = (id: Id, reason: string) =>
  mockApi(() => {
    const current = campaignStore.get(id);
    if (!current) throw new ApiError("Campaign not found.", 404);
    if (!reason.trim()) throw new ApiError("Say why, so the organiser knows what to fix.", 422);
    return toStudio(campaignStore.update(id, { publishStatus: "draft", takenDown: { at: new Date().toISOString(), reason: reason.trim() } })!);
  });

export const restoreCampaign = (id: Id) =>
  mockApi(() => {
    const current = campaignStore.get(id);
    if (!current?.takenDown) throw new ApiError("This campaign isn't taken down.", 409);
    return toStudio(campaignStore.update(id, { publishStatus: "published", takenDown: null })!);
  });

/** Only a campaign nobody has voted in or paid for can be deleted. */
export const deleteStudioCampaign = (id: Id) =>
  mockApi(() => {
    if (platformVotes(id) > 0 || orderStore.list().some((o) => o.campaignId === id)) {
      throw new ApiError("This campaign has votes or payments, so it can't be deleted. End it instead.", 409);
    }
    contestantStore.list().filter((c) => c.campaignId === id).forEach((c) => contestantStore.remove(c.id));
    campaignStore.remove(id);
  });

/* Contestants */

export const listContestants = (campaignId: Id, { signal }: RequestOptions = {}) =>
  mockApi(() => standings(campaignId).sort((a, b) => a.number - b.number), 150, signal);

export function checkContestant(data: Partial<ContestantInput>) {
  if (data.fullName !== undefined && !data.fullName.trim()) throw new ApiError("Enter the contestant's name.", 422);
  if (data.photo !== undefined && !isImage(data.photo)) throw new ApiError("The photo must be an upload or an https:// link.", 422);
}

export const createContestant = (data: ContestantInput) =>
  mockApi(() => {
    if (!campaignStore.get(data.campaignId)) throw new ApiError("Campaign not found.", 404);
    checkContestant(data);
    const taken = standings(data.campaignId);
    const number = data.number ?? Math.max(0, ...taken.map((c) => c.number)) + 1;
    if (taken.some((c) => c.number === number)) throw new ApiError(`Number ${number} is already taken in this campaign.`, 409);
    return contestantStore.create({ ...data, fullName: data.fullName.trim(), bio: data.bio?.trim() ?? "", number, votes: 0 });
  });

export const updateContestant = (id: Id, { campaignId: _c, ...data }: Partial<ContestantInput>) =>
  mockApi(() => {
    checkContestant(data);
    return contestantStore.update(id, data);
  });

/** A contestant with votes stays, so the result always adds up. */
export const deleteContestant = (id: Id) =>
  mockApi(() => {
    const row = contestantStore.get(id);
    if (!row) return;
    const counted = standings(row.campaignId).find((c) => c.id === id)?.votes ?? 0;
    if (counted > 0) throw new ApiError("This contestant has votes, so they can't be removed.", 409);
    contestantStore.remove(id);
  });
