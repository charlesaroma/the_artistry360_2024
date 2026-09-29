/* Gallery Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { galleryData, GALLERY_CATEGORIES } from "@/data/gallery";
import { galleryItems } from "@/data/studioGallery";

/** Public gallery: alumni slider and the categorised talent grid. */
export function getGallery() {
  return mockApi(() => ({ ...galleryData, categories: GALLERY_CATEGORIES }));
}

/* Studio */
const items = createCollection("gallery", galleryItems, { idPrefix: "gal" });

export const listGalleryItems = () => mockApi(items.list);
export const createGalleryItem = (data) => mockApi(() => items.create(data));
export const updateGalleryItem = (id, data) => mockApi(() => items.update(id, data));
export const deleteGalleryItem = (id) => mockApi(() => items.remove(id));
