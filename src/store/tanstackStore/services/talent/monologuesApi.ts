/* Talent Monologues Service */
// Public: GET talent/:talentId/monologues. Studio (realm: admin): list all,
// create, update, delete. The server re-checks every link: a YouTube link
// must carry a valid video ID; an upload must play from the video provider.
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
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

const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.talentMonologues}/${id}`;

/* Public */
export const listMonologues = (talentId: string, { signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Monologue>(`${routes.talent}/${encodeURIComponent(talentId)}/monologues`, { signal }) : mockApi(() => monologues.list().filter((m) => m.talentId === talentId).sort(newestFirst), 250, signal);

/* Studio */
export const listAllMonologues = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Monologue>(routes.talentMonologues, { ...admin, signal }) : mockApi(() => monologues.list().sort(newestFirst), 250, signal);
// The API gives the date; a new link is checked against its source, so an edit sends both.
export const createMonologue = ({ createdAt: _at, ...data }: NewRow<Monologue>) =>
  !useMockApi ? http.post<Monologue>(routes.talentMonologues, data, admin) : mockApi(() => {
    check(data);
    return monologues.create({ ...data, createdAt: _at ?? new Date().toISOString() });
  });
export const updateMonologue = (id: Id, data: Partial<Monologue>) =>
  !useMockApi ? http.patch<Monologue>(path(id), data, admin) : mockApi(() => {
    check(data);
    return monologues.update(id, data);
  });
export const deleteMonologue = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => monologues.remove(id)));
