/* News Service (Studio, realm: admin) */
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Article } from "../types";
import { newsEventsData } from "@/data/studioNews";

/** Services only: the home strip (eventsApi) reads the published ones. */
export const articles = createCollection<Article>("news", newsEventsData as Article[], { idPrefix: "ART" });

// Live: `content/news` (server/src/services/content/news.mjs). The API checks every field.
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.contentNews}/${id}`;

export const listArticles = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<Article>(routes.contentNews, { ...admin, signal }) : mockApi(articles.list, 250, signal);
export const createArticle = (data: NewRow<Article>) =>
  !useMockApi ? http.post<Article>(routes.contentNews, data, admin) : mockApi(() => articles.create(data));
export const updateArticle = (id: Id, data: Partial<Article>) =>
  !useMockApi ? http.patch<Article>(path(id), data, admin) : mockApi(() => articles.update(id, data));
export const deleteArticle = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => articles.remove(id)));
