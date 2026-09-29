/* Profiles Service */
// Public talent profiles. Only first name and talent ID are public (PRD 3.1).
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import type { Profile } from "../types";
import { profilesData } from "@/data/profiles";

/** The roster's page size (GET talent/profiles?page=&pageSize=). */
export const PROFILES_PAGE_SIZE = 20;

export interface ProfilePage {
  items: PublicProfile[];
  page: number;
  pageCount: number;
  total: number;
}

/**
 * The only fields that may leave this service. An allowlist, not a denylist:
 * when the API returns more (a full name, a phone number), nothing extra
 * reaches the page by accident.
 */
const PUBLIC_FIELDS = ["id", "talentId", "firstName", "shortBio", "profileImg", "headerImage", "features", "projects"] as const;
export type PublicProfile = Pick<Profile, (typeof PUBLIC_FIELDS)[number]>;
const toPublic = (p: Profile): PublicProfile =>
  Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, p[k]])) as PublicProfile;

export function listProfiles({ page = 1, pageSize = PROFILES_PAGE_SIZE, signal }: RequestOptions & { page?: number; pageSize?: number } = {}) {
  return mockApi((): ProfilePage => {
    const total = profilesData.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
    const start = (current - 1) * pageSize;
    return { items: profilesData.slice(start, start + pageSize).map(toPublic), page: current, pageCount, total };
  }, 250, signal);
}

export function getProfile(id: Id, { signal }: RequestOptions = {}) {
  return mockApi(() => {
    const profile = profilesData.find((p) => p.id === id);
    if (!profile) throw new ApiError("Profile not found.", 404);
    return toPublic(profile);
  }, 250, signal);
}
