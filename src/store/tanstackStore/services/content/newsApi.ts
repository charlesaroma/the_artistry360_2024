/* News Service (Studio, realm: admin) */
import { mockApi } from "../api/mock";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { Article } from "../types";
import { newsEventsData } from "@/data/studioNews";

/** Services only: the home strip (eventsApi) reads the published ones. */
export const articles = createCollection<Article>("news", newsEventsData as Article[], { idPrefix: "ART" });

export const listArticles = ({ signal }: RequestOptions = {}) => mockApi(articles.list, 250, signal);
export const createArticle = (data: NewRow<Article>) => mockApi(() => articles.create(data));
export const updateArticle = (id: Id, data: Partial<Article>) => mockApi(() => articles.update(id, data));
export const deleteArticle = (id: Id) => mockApi(() => articles.remove(id));
