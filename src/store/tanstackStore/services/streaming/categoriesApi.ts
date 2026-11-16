/* Streaming Categories Service (realm: admin to write) */
import { ApiError, mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection } from "../store/collectionStore";
import type { Category } from "../types";
import { streamingCategoriesSeed } from "@/data/streamingCategories";

const categories = createCollection<Category>("streaming-categories:2", streamingCategoriesSeed, { idPrefix: "cat" });

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Live: `routes.streamingCategories` (server/src/services/streaming/terms.mjs): duplicates are 409s.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.streamingCategories}/${id}`;

export const listCategories = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Category>(routes.streamingCategories, { signal }) : mockApi(categories.list, 250, signal);

function assertUnique(name: string, exceptId?: Id) {
  const taken = categories.list().some((c) => c.id !== exceptId && c.name.toLowerCase() === name.trim().toLowerCase());
  if (taken) throw new ApiError("That category already exists.", 409);
}

export const createCategory = ({ name }: { name: string }) =>
  !useMockApi ? http.post<Category>(routes.streamingCategories, { name }, admin) : mockApi(() => {
    assertUnique(name);
    return categories.create({ name: name.trim(), slug: slugify(name) });
  });

export const updateCategory = (id: Id, { name }: { name: string }) =>
  !useMockApi ? http.patch<Category>(path(id), { name }, admin) : mockApi(() => {
    assertUnique(name, id);
    return categories.update(id, { name: name.trim(), slug: slugify(name) });
  });

export const deleteCategory = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => categories.remove(id)));
