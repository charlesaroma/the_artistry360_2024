/* Video Types Service (realm: staff to write) */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { VideoType } from "../types";
import { streamingTypesSeed } from "@/data/streamingTypes";
import { countTitles } from "./titlesApi";

const types = createCollection<VideoType>("streaming-types", streamingTypesSeed, { idPrefix: "type" });

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function assertUnique(name: string, exceptId?: Id) {
  const taken = types.list().some((t) => t.id !== exceptId && t.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That type already exists.", 409);
}

export const listTypes = ({ signal }: RequestOptions = {}) => mockApi(types.list, 250, signal);

export const createType = ({ name }: { name: string }) =>
  mockApi(() => {
    assertUnique(name);
    return types.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateType = (id: Id, { name }: { name: string }) =>
  mockApi(() => {
    assertUnique(name, id);
    return types.update(id, { name: name.trim(), slug: slugify(name) });
  });

/** Every title needs a type, so one in use cannot be deleted. */
export const deleteType = (id: Id) =>
  mockApi(() => {
    const used = countTitles((t) => t.type === id);
    if (used) throw new ApiError(`${used} title${used > 1 ? "s use" : " uses"} this type. Move them to another type first.`, 409);
    types.remove(id);
  });
