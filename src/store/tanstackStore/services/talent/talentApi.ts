/* Talent Service (Studio, realm: admin; carries private fields) */
// One list for the Studio and the site. The public roster reads it through
// profilesApi's allowlist. The server re-checks every field; the checks here
// mirror the ones it must make.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { MAX_TALENT_PHOTOS, useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Talent, TalentInput } from "../types";
import { talentSeed } from "@/data/talent";
import { allDisciplines } from "../studio/optionsApi";

/** Services only (profiles, bookings): the UI goes through the functions below. */
export const talentStore = createCollection<Talent>("talent", talentSeed as Talent[], { idPrefix: "t" });

// Uploaded photos are kept as downscaled data URLs in this demo; links must be https.
const isImage = (v: string) => v === "" || /^https:\/\//.test(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v);

function check(data: Partial<TalentInput>) {
  if (data.firstName !== undefined && !data.firstName.trim()) throw new ApiError("Enter a first name.", 422);
  if (data.primaryRole !== undefined && !allDisciplines().includes(data.primaryRole)) throw new ApiError("Choose a discipline from the list.", 422);
  for (const key of ["profileImg", "headerImage"] as const) {
    if (data[key] !== undefined && !isImage(data[key])) throw new ApiError("Photos must be an upload or an https:// link.", 422);
  }
  if (data.photos !== undefined) {
    if (!Array.isArray(data.photos) || data.photos.length > MAX_TALENT_PHOTOS) throw new ApiError(`Up to ${MAX_TALENT_PHOTOS} extra photos.`, 422);
    if (data.photos.some((v) => !v || !isImage(v))) throw new ApiError("Photos must be an upload or an https:// link.", 422);
  }
}

/** Next free reference: T-011 after T-010. IDs are never reused. */
function nextTalentId() {
  const top = Math.max(0, ...talentStore.list().map((t) => Number(t.talentId.slice(2)) || 0));
  return `T-${String(top + 1).padStart(3, "0")}`;
}

// Live: `talent` (server/src/services/talent/talent.mjs). A talent is addressed by its slug, t-001.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.talent}/${id}`;

const byTalentId = (a: Talent, b: Talent) => a.talentId.localeCompare(b.talentId);
export const listTalent = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Talent>(routes.talent, { ...admin, signal }) : mockApi(() => talentStore.list().sort(byTalentId), 250, signal);

export const createTalent = (data: TalentInput) =>
  !useMockApi ? http.post<Talent>(routes.talent, data, admin) : mockApi(() => {
    check(data);
    const talentId = nextTalentId();
    return talentStore.create({ ...data, projects: data.projects ?? [], id: talentId.toLowerCase(), talentId });
  });

// The talent reference and URL never change once issued.
export const updateTalent = (id: Id, { id: _id, talentId: _tid, ...data }: Partial<Talent>) =>
  !useMockApi ? http.patch<Talent>(path(id), data, admin) : mockApi(() => {
    check(data);
    return talentStore.update(id, data);
  });

export const deleteTalent = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => talentStore.remove(id)));
