import apiClient from "./apiClient";

// ─── Gallery ───

export const getAllGalleryImages = () => apiClient("/gallery");

export const uploadGalleryImage = (imageData) =>
  apiClient("/gallery", {
    method: "POST",
    body: JSON.stringify(imageData),
  });

export const updateGalleryImage = (id, imageData) =>
  apiClient(`/gallery/${id}`, {
    method: "PUT",
    body: JSON.stringify(imageData),
  });

export const deleteGalleryImage = (id) =>
  apiClient(`/gallery/${id}`, {
    method: "DELETE",
  });

export const toggleGalleryVisibility = (id) =>
  apiClient(`/gallery/${id}/toggle-visibility`, {
    method: "PATCH",
  });
