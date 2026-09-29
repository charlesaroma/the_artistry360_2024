/* Studio Website Queries */
import { queryOptions } from "@tanstack/react-query";

import * as gallery from "../../services/content/galleryApi";
import * as news from "../../services/content/newsApi";
import * as live from "../../services/academy/liveClassesApi";
import * as talent from "../../services/talent/talentApi";
import type { Article, GalleryItem, LiveClass, Talent } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import type { Id } from "../../services/api/types";
import { staffRoot } from "../keys";
import { academyQueries } from "../site/academy";
import { collectionQueries, type CollectionResource } from "./collection";

export const talentQueries = collectionQueries<Talent>("talent", talent.listTalent, { label: "the talent roster" });
export const talentResource: CollectionResource<Talent, NewRow<Talent>, Partial<Talent>> = {
  queries: talentQueries,
  create: talent.createTalent,
  update: talent.updateTalent,
  remove: talent.deleteTalent,
};

export const newsQueries = collectionQueries<Article>("news", news.listArticles, { label: "news" });
export const newsResource: CollectionResource<Article, NewRow<Article>, Partial<Article>> = {
  queries: newsQueries,
  create: news.createArticle,
  update: news.updateArticle,
  remove: news.deleteArticle,
};

export const galleryQueries = collectionQueries<GalleryItem>("gallery", gallery.listGalleryItems, { label: "the gallery" });
export const galleryResource: CollectionResource<GalleryItem, NewRow<GalleryItem>, Partial<GalleryItem>> = {
  queries: galleryQueries,
  create: gallery.createGalleryItem,
  update: gallery.updateGalleryItem,
  remove: gallery.deleteGalleryItem,
};

export const liveClassQueries = {
  ...collectionQueries<LiveClass>("live-classes", live.listLiveClasses, { label: "live classes" }),
  /** OBS server and stream key: shown once, never cached. */
  ingest: (id: Id) =>
    queryOptions({
      queryKey: [...staffRoot, "ingest", id] as const,
      queryFn: ({ signal }) => live.getIngest(id, { signal }),
      staleTime: 0,
      gcTime: 0,
    }),
};
export const liveClassesResource: CollectionResource<LiveClass, Partial<NewRow<LiveClass>>, Partial<LiveClass>> = {
  queries: liveClassQueries,
  create: live.createLiveClass,
  update: live.updateLiveClass,
  remove: live.deleteLiveClass,
  // The public /classes timetable reads the same classes.
  alsoInvalidates: [academyQueries.all()],
};
