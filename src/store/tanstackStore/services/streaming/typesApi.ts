/* Video Types Service (realm: admin to write) */
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { VideoType } from "../types";
import { streamingTypesSeed } from "@/data/streamingTypes";
import { countTitles } from "./titlesApi";

const types = createCollection<VideoType>("streaming-types:2", streamingTypesSeed, { idPrefix: "type" });

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function assertUnique(name: string, exceptId?: Id) {
  const taken = types.list().some((t) => t.id !== exceptId && t.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That type already exists.", 409);
}

// Live: `routes.streamingTypes` (server/src/services/streaming/terms.mjs): duplicates are 409s and a type in use can't be deleted.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingTypes}/${id}`;

export const listTypes = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<VideoType>(routes.streamingTypes, { signal }) : mockApi(types.list, 250, signal);

export const createType = ({ name }: { name: string }) =>
  !useMockApi ? http.post<VideoType>(routes.streamingTypes, { name }, admin) : mockApi(() => {
    assertUnique(name);
    return types.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateType = (id: Id, { name }: { name: string }) =>
  !useMockApi ? http.patch<VideoType>(path(id), { name }, admin) : mockApi(() => {
    assertUnique(name, id);
    return types.update(id, { name: name.trim(), slug: slugify(name) });
  });

/** Every title needs a type, so one in use cannot be deleted. */
export const deleteType = (id: Id) =>
  !useMockApi ? http.del(path(id), admin) : mockApi(() => {
    const used = countTitles((t) => t.type === id);
    if (used) throw new ApiError(`${used} title${used > 1 ? "s use" : " uses"} this type. Move them to another type first.`, 409);
    types.remove(id);
  });
