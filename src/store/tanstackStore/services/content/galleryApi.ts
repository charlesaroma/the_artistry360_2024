/* Gallery Service */
// One list of photos: the Studio edits it, /gallery shows the Visible ones.
// Live: `gallery` (server/src/services/gallery/gallery.mjs).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { GalleryItem, PublicGallery } from "../types";
import { galleryItems } from "@/data/studioGallery";
import { ALUMNI } from "@/utils/gallery";
import { optionStore } from "../studio/optionsApi";

const items = createCollection<GalleryItem>("gallery", galleryItems as GalleryItem[], { idPrefix: "gal" });

/** Public gallery: "Alumni" photos in the slider, the rest in the categorised grid. */
export function getGallery({ signal }: RequestOptions = {}): Promise<PublicGallery> {
  if (!useMockApi) return http.get<PublicGallery>(routes.gallery, { signal });
  return mockApi(() => {
    const visible = items.list().filter((i) => i.status === "Visible");
    const grid = visible.filter((i) => i.category !== ALUMNI);
    const used = new Set(grid.map((i) => i.category));
    return {
      alumniImages: visible.filter((i) => i.category === ALUMNI).map(({ id, title, image }) => ({ id, name: title, image })),
      talentImages: grid.map(({ id, title, category, image }) => ({ id, title, category, image })),
      categories: ["All", ...optionStore.get().galleryCategories.filter((c) => c !== ALUMNI && used.has(c))],
    };
  }, 250, signal);
}

/* Studio (realm: admin) */
const admin = { realm: "admin" as const };
const path = (id: Id) => `${routes.gallery}/${id}`;

export const listGalleryItems = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.getArray<GalleryItem>(routes.galleryPhotos, { ...admin, signal }) : mockApi(items.list, 250, signal);
export const createGalleryItem = (data: NewRow<GalleryItem>) =>
  !useMockApi ? http.post<GalleryItem>(routes.gallery, data, admin) : mockApi(() => items.create(data));
export const updateGalleryItem = (id: Id, data: Partial<GalleryItem>) =>
  !useMockApi ? http.patch<GalleryItem>(path(id), data, admin) : mockApi(() => items.update(id, data));
export const deleteGalleryItem = (id: Id) => (!useMockApi ? http.del(path(id), admin) : mockApi(() => items.remove(id)));
