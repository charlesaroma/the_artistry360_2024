/* Streaming Titles Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import type { Id, RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createCollection } from "../store/collectionStore";
import type { Title, TitleVideo } from "../types";
import { streamingTitlesSeed } from "@/data/streamingTitles";

const titles = createCollection<Title>("streaming-titles", streamingTitlesSeed as Title[], { idPrefix: "ttl" });

const stamp = <T extends object>(data: T) => ({ ...data, updatedAt: new Date().toISOString() });

/* Studio (realm: admin); the stream site reads published titles only */

export const listTitles = ({ signal }: RequestOptions = {}) => mockApi(titles.list, 250, signal);

export function getTitle(id: Id, { signal }: RequestOptions = {}) {
  return mockApi(() => {
    const title = titles.get(id);
    if (!title) throw new ApiError("Title not found.", 404);
    return title;
  }, 250, signal);
}

/** A new title starts as a draft with no video; the upload attaches one. */
export function createTitle(data: Partial<Title> & { title: string }) {
  return mockApi(() =>
    titles.create(
      stamp<Omit<Title, "id">>({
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

export const updateTitle = (id: Id, data: Partial<Title>) => mockApi(() => titles.update(id, stamp(data)));
export const deleteTitle = (id: Id) => mockApi(() => titles.remove(id));

/** How many titles match; lets the types service refuse to orphan titles. */
export const countTitles = (predicate: (title: Title) => boolean) => titles.list().filter(predicate).length;

/** Patches only the video block, leaving edits made meanwhile untouched. */
export function setTitleVideo(id: Id, video: Partial<TitleVideo>) {
  return mockApi(() => {
    const current = titles.get(id);
    if (!current) return null;
    return titles.update(id, stamp({ video: { ...current.video, ...video } }));
  }, 0);
}
