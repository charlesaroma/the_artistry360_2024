/* Video Types Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { streamingTypesSeed } from "@/data/streamingTypes";
import { countTitles } from "./titlesApi";

const types = createCollection("streaming-types", streamingTypesSeed, { idPrefix: "type" });

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function assertUnique(name, exceptId) {
  const taken = types.list().some((t) => t.id !== exceptId && t.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That type already exists.", 409);
}

export const listTypes = () => mockApi(types.list);

export const createType = ({ name }) =>
  mockApi(() => {
    assertUnique(name);
    return types.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateType = (id, { name }) =>
  mockApi(() => {
    assertUnique(name, id);
    return types.update(id, { name: name.trim(), slug: slugify(name) });
  });

/** Every title needs a type, so one in use cannot be deleted. */
export const deleteType = (id) =>
  mockApi(() => {
    const used = countTitles((t) => t.type === id);
    if (used) throw new ApiError(`${used} title${used > 1 ? "s use" : " uses"} this type. Move them to another type first.`, 409);
    types.remove(id);
  });
