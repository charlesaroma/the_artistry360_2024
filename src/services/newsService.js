import apiClient from "./apiClient";

// ─── News & Events ───

export const getAllNews = () => apiClient("/news");

export const getNewsById = (id) => apiClient(`/news/${id}`);

export const createNews = (articleData) =>
  apiClient("/news", {
    method: "POST",
    body: JSON.stringify(articleData),
  });

export const updateNews = (id, articleData) =>
  apiClient(`/news/${id}`, {
    method: "PUT",
    body: JSON.stringify(articleData),
  });

export const deleteNews = (id) =>
  apiClient(`/news/${id}`, {
    method: "DELETE",
  });
