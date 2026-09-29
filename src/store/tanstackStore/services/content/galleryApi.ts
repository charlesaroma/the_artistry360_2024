/* Gallery Service */
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { GalleryItem, PublicGallery } from "../types";
import { galleryData, GALLERY_CATEGORIES } from "@/data/gallery";
import { galleryItems } from "@/data/studioGallery";

/** Public gallery: alumni slider and the categorised talent grid. */
export function getGallery({ signal }: RequestOptions = {}): Promise<PublicGallery> {
  return mockApi(() => ({ ...galleryData, categories: GALLERY_CATEGORIES }), 250, signal);
}

/* Studio (realm: admin) */
const items = createCollection<GalleryItem>("gallery", galleryItems, { idPrefix: "gal" });

export const listGalleryItems = ({ signal }: RequestOptions = {}) => mockApi(items.list, 250, signal);
export const createGalleryItem = (data: NewRow<GalleryItem>) => mockApi(() => items.create(data));
export const updateGalleryItem = (id: Id, data: Partial<GalleryItem>) => mockApi(() => items.update(id, data));
export const deleteGalleryItem = (id: Id) => mockApi(() => items.remove(id));
