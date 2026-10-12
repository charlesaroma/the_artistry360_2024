/* Gallery Service */
// One list of photos: the Studio edits it, /gallery shows the Visible ones.
import { mockApi } from "../api/mock";
import type { Id, RequestOptions } from "../api/types";
import { createCollection, type NewRow } from "../store/collectionStore";
import type { GalleryItem, PublicGallery } from "../types";
import { galleryItems } from "@/data/studioGallery";
import { ALUMNI } from "@/utils/gallery";
import { optionStore } from "../studio/optionsApi";

const items = createCollection<GalleryItem>("gallery", galleryItems as GalleryItem[], { idPrefix: "gal" });

/** Public gallery: "Alumni" photos in the slider, the rest in the categorised grid. */
export function getGallery({ signal }: RequestOptions = {}): Promise<PublicGallery> {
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
export const listGalleryItems = ({ signal }: RequestOptions = {}) => mockApi(items.list, 250, signal);
export const createGalleryItem = (data: NewRow<GalleryItem>) => mockApi(() => items.create(data));
export const updateGalleryItem = (id: Id, data: Partial<GalleryItem>) => mockApi(() => items.update(id, data));
export const deleteGalleryItem = (id: Id) => mockApi(() => items.remove(id));
