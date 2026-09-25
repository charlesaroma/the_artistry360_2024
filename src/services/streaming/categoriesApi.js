/* Streaming Categories Service */
import { mockApi } from "@/api/mock";
import { createCollection } from "../store/collectionStore";
import { streamingCategoriesSeed } from "@/data/streamingCategories";

const categories = createCollection("streaming-categories", streamingCategoriesSeed, { idPrefix: "cat" });

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const listCategories = () => mockApi(categories.list);
export const createCategory = ({ name }) => mockApi(() => categories.create({ name, slug: slugify(name) }));
export const updateCategory = (id, { name }) => mockApi(() => categories.update(id, { name, slug: slugify(name) }));
export const deleteCategory = (id) => mockApi(() => categories.remove(id));
