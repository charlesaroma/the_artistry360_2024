/* Profiles Service */
// The public roster: published talent only, through an allowlist. Only the
// first name and talent ID identify anyone (PRD 3.1).
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import type { Talent } from "../types";
import { talentStore } from "./talentApi";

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
const PUBLIC_FIELDS = [
  "id", "talentId", "firstName", "primaryRole", "otherRoles", "skills", "experience", "base", "languages",
  "availability", "shortBio", "profileImg", "headerImage", "photos", "projects",
] as const;
export type PublicProfile = Pick<Talent, (typeof PUBLIC_FIELDS)[number]>;
// The header photo is optional; the profile photo stands in for it.
const toPublic = (p: Talent): PublicProfile => {
  const out = Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, p[k]])) as PublicProfile;
  // No extra photos is an empty list, whatever the API sent.
  return { ...out, headerImage: p.headerImage || p.profileImg, photos: Array.isArray(p.photos) ? p.photos.filter((x) => typeof x === "string" && x) : [] };
};

// Live: `talent/profiles`. The API applies the same allowlist; toPublic runs again here all the same.
export function listProfiles({ page = 1, pageSize = PROFILES_PAGE_SIZE, signal }: RequestOptions & { page?: number; pageSize?: number } = {}) {
  if (!useMockApi) {
    return http.get<ProfilePage>(routes.talentProfiles, { params: { page, pageSize }, signal }).then((p) => ({
      page: p?.page ?? page,
      pageCount: p?.pageCount ?? 1,
      total: p?.total ?? 0,
      // An empty or `null` answer is an empty roster page, not a crash.
      items: (Array.isArray(p?.items) ? p.items : []).map((t) => toPublic(t as Talent)),
    }));
  }
  return mockApi((): ProfilePage => {
    const published = talentStore.list().filter((t) => t.published).sort((a, b) => a.talentId.localeCompare(b.talentId));
    const total = published.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
    const start = (current - 1) * pageSize;
    return { items: published.slice(start, start + pageSize).map(toPublic), page: current, pageCount, total };
  }, 250, signal);
}

export function getProfile(id: Id, { signal }: RequestOptions = {}) {
  if (!useMockApi) return http.get<PublicProfile>(`${routes.talentProfiles}/${encodeURIComponent(id)}`, { signal }).then((t) => toPublic(t as Talent));
  return mockApi(() => {
    const profile = talentStore.get(id);
    if (!profile?.published) throw new ApiError("Profile not found.", 404);
    return toPublic(profile);
  }, 250, signal);
}
