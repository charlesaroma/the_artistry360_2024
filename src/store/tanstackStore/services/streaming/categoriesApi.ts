/* Streaming Categories Service (realm: admin to write) */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { Category } from "../types";
import { streamingCategoriesSeed } from "@/data/streamingCategories";

const categories = createCollection<Category>("streaming-categories", streamingCategoriesSeed, { idPrefix: "cat" });

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const listCategories = ({ signal }: RequestOptions = {}) => mockApi(categories.list, 250, signal);
function assertUnique(name: string, exceptId?: Id) {
  const taken = categories.list().some((c) => c.id !== exceptId && c.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That category already exists.", 409);
}

export const createCategory = ({ name }: { name: string }) =>
  mockApi(() => {
    assertUnique(name);
    return categories.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateCategory = (id: Id, { name }: { name: string }) =>
  mockApi(() => {
    assertUnique(name, id);
    return categories.update(id, { name: name.trim(), slug: slugify(name) });
  });
export const deleteCategory = (id: Id) => mockApi(() => categories.remove(id));
