/* Streaming Titles Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { createCollection } from "../store/collectionStore";
import { streamingTitlesSeed } from "@/data/streamingTitles";

const titles = createCollection("streaming-titles", streamingTitlesSeed, { idPrefix: "ttl" });

const stamp = (data) => ({ ...data, updatedAt: new Date().toISOString() });

export const listTitles = () => mockApi(titles.list);

export function getTitle(id) {
  return mockApi(() => {
    const title = titles.get(id);
    if (!title) throw new ApiError("Title not found.", 404);
    return title;
  });
}

/** A new title starts as a draft with no video; the upload attaches one. */
export function createTitle(data) {
  return mockApi(() =>
    titles.create(
      stamp({
        type: "film",
        synopsis: "",
        description: "",
        categoryIds: [],
        language: "English",
        ageRating: "PG",
        releaseYear: new Date().getFullYear(),
        cast: [],
        crew: [],
        poster: "",
        backdrop: "",
        trailerUrl: "",
        video: { status: "none" },
        access: { tier: "subscription", priceUGX: 0 },
        publishStatus: "draft",
        releaseAt: null,
        featured: false,
        views: 0,
        ...data,
      }),
    ),
  );
}

export const updateTitle = (id, data) => mockApi(() => titles.update(id, stamp(data)));
export const deleteTitle = (id) => mockApi(() => titles.remove(id));

/** How many titles match; lets the types service refuse to orphan titles. */
export const countTitles = (predicate) => titles.list().filter(predicate).length;

/** Patches only the video block, leaving edits made meanwhile untouched. */
export function setTitleVideo(id, video) {
  return mockApi(() => {
    const current = titles.get(id);
    if (!current) return null;
    return titles.update(id, stamp({ video: { ...current.video, ...video } }));
  }, 0);
}
