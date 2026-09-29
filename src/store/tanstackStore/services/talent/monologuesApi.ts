/* Talent Monologues Service */
// Public: GET talent/:talentId/monologues. Studio (realm: admin): list all,
// create, update, delete. The server re-checks every link: a YouTube link
// must carry a valid video ID; an upload must play from the video provider.
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Monologue } from "../types";
import { monologuesSeed } from "@/data/monologues";
import { isPlayableUpload, youtubeId } from "@/utils/video";

const monologues = createCollection<Monologue>("monologues", monologuesSeed as Monologue[], { idPrefix: "mono" });
const newestFirst = (a: Monologue, b: Monologue) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

function check(row: Partial<Monologue>) {
  if (row.source === "youtube" && !youtubeId(row.url ?? "")) throw new ApiError("That isn't a YouTube video link.", 422);
  if (row.source === "upload" && !isPlayableUpload(row.url ?? "")) throw new ApiError("The upload has no playable link yet.", 422);
}

/* Public */
export const listMonologues = (talentId: string, { signal }: RequestOptions = {}) =>
  mockApi(() => monologues.list().filter((m) => m.talentId === talentId).sort(newestFirst), 250, signal);

/* Studio */
export const listAllMonologues = ({ signal }: RequestOptions = {}) => mockApi(() => monologues.list().sort(newestFirst), 250, signal);
export const createMonologue = (data: NewRow<Monologue>) =>
  mockApi(() => {
    check(data);
    return monologues.create({ ...data, createdAt: data.createdAt ?? new Date().toISOString() });
  });
export const updateMonologue = (id: Id, data: Partial<Monologue>) =>
  mockApi(() => {
    check(data);
    return monologues.update(id, data);
  });
export const deleteMonologue = (id: Id) => mockApi(() => monologues.remove(id));
