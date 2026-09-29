/* Streaming Categories Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { streamingCategoriesSeed } from "@/data/streamingCategories";

const categories = createCollection("streaming-categories", streamingCategoriesSeed, { idPrefix: "cat" });

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const listCategories = () => mockApi(categories.list);
function assertUnique(name, exceptId) {
  const taken = categories.list().some((c) => c.id !== exceptId && c.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That category already exists.", 409);
}

export const createCategory = ({ name }) =>
  mockApi(() => {
    assertUnique(name);
    return categories.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateCategory = (id, { name }) =>
  mockApi(() => {
    assertUnique(name, id);
    return categories.update(id, { name: name.trim(), slug: slugify(name) });
  });
export const deleteCategory = (id) => mockApi(() => categories.remove(id));
