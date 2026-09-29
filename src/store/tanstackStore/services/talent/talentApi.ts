/* Talent Service (Studio, realm: admin; carries private fields) */
// One list for the Studio and the site. The public roster reads it through
// profilesApi's allowlist. The server re-checks every field; the checks here
// mirror the ones it must make.
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { Talent, TalentInput } from "../types";
import { talentSeed } from "@/data/talent";
import { DISCIPLINES } from "@/utils/talent";

/** Services only (profiles, bookings): the UI goes through the functions below. */
export const talentStore = createCollection<Talent>("talent", talentSeed as Talent[], { idPrefix: "t" });

// Uploaded photos are kept as downscaled data URLs in this demo; links must be https.
const isImage = (v: string) => v === "" || /^https:\/\//.test(v) || /^data:image\/(jpeg|png|webp);base64,/.test(v);

function check(data: Partial<TalentInput>) {
  if (data.firstName !== undefined && !data.firstName.trim()) throw new ApiError("Enter a first name.", 422);
  if (data.primaryRole !== undefined && !DISCIPLINES.includes(data.primaryRole)) throw new ApiError("Choose a discipline from the list.", 422);
  for (const key of ["profileImg", "headerImage"] as const) {
    if (data[key] !== undefined && !isImage(data[key])) throw new ApiError("Photos must be an upload or an https:// link.", 422);
  }
}

/** Next free reference: T-011 after T-010. IDs are never reused. */
function nextTalentId() {
  const top = Math.max(0, ...talentStore.list().map((t) => Number(t.talentId.slice(2)) || 0));
  return `T-${String(top + 1).padStart(3, "0")}`;
}

const byTalentId = (a: Talent, b: Talent) => a.talentId.localeCompare(b.talentId);
export const listTalent = ({ signal }: RequestOptions = {}) => mockApi(() => talentStore.list().sort(byTalentId), 250, signal);

export const createTalent = (data: TalentInput) =>
  mockApi(() => {
    check(data);
    const talentId = nextTalentId();
    return talentStore.create({ ...data, projects: data.projects ?? [], id: talentId.toLowerCase(), talentId });
  });

// The talent reference and URL never change once issued.
export const updateTalent = (id: Id, { id: _id, talentId: _tid, ...data }: Partial<Talent>) =>
  mockApi(() => {
    check(data);
    return talentStore.update(id, data);
  });

export const deleteTalent = (id: Id) => mockApi(() => talentStore.remove(id));
