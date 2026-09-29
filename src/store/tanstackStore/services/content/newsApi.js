/* News Service (Studio) */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { newsEventsData } from "@/data/studioNews";

const articles = createCollection("news", newsEventsData, { idPrefix: "ART" });

export const listArticles = () => mockApi(articles.list);
export const createArticle = (data) => mockApi(() => articles.create(data));
export const updateArticle = (id, data) => mockApi(() => articles.update(id, data));
export const deleteArticle = (id) => mockApi(() => articles.remove(id));
