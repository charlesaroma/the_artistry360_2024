/* Studio Streaming Queries */
// Everything here is what stream.theartistry360.com shows; see section 11 of
// docs/14-state-management.md for how an edit reaches that site.
import { queryOptions } from "@tanstack/react-query";

import * as ads from "../../services/streaming/adsApi";
import * as categories from "../../services/streaming/categoriesApi";
import * as plans from "../../services/streaming/plansApi";
import * as reels from "../../services/streaming/reelsApi";
import * as site from "../../services/streaming/streamSiteApi";
import * as titles from "../../services/streaming/titlesApi";
import * as types from "../../services/streaming/typesApi";
import type { AdSettings, Category, Plan, Reel, StreamSite, Title, VideoType } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import { adminRoot } from "../keys";
import { collectionQueries, documentQueries, type CollectionResource, type DocumentResource } from "./collection";

export const titleQueries = collectionQueries<Title>("titles", titles.listTitles, { label: "the library" });
export const titlesResource: CollectionResource<Title, Partial<Title> & { title: string }, Partial<Title>> = {
  queries: titleQueries,
  create: titles.createTitle,
  update: titles.updateTitle,
  remove: titles.deleteTitle,
};

// Reels: scenes of titles for the stream site's feed (docs/09-streaming.md).
export const reelQueries = collectionQueries<Reel>("reels", reels.listReels, { label: "reels" });
export const reelsResource: CollectionResource<Reel, Parameters<typeof reels.createReel>[0], Partial<Reel>> = {
  queries: reelQueries,
  create: reels.createReel,
  update: reels.updateReel,
  remove: reels.deleteReel,
};

// Types and categories change only when admins edit them, and every edit
// invalidates them. Infinity, not "static": a static query is never
// refetched, even by invalidateQueries, so edits would not show.
export const typeQueries = collectionQueries<VideoType>("types", types.listTypes, { staleTime: Infinity, label: "video types" });
export const typesResource: CollectionResource<VideoType, { name: string }, { name: string }> = {
  queries: typeQueries,
  create: types.createType,
  update: types.updateType,
  remove: types.deleteType,
  // Types & Categories shows these errors inline ("in use", "already exists").
  handlesErrors: true,
};

export const categoryQueries = collectionQueries<Category>("categories", categories.listCategories, {
  staleTime: Infinity,
  label: "categories",
});
export const categoriesResource: CollectionResource<Category, { name: string }, { name: string }> = {
  queries: categoryQueries,
  create: categories.createCategory,
  update: categories.updateCategory,
  remove: categories.deleteCategory,
  handlesErrors: true,
};

export const planQueries = {
  ...collectionQueries<Plan>("plans", plans.listPlans, { label: "plans" }),
  /** Finance role only; created by PesaPal payments, never by admins. */
  subscribers: () =>
    queryOptions({
      queryKey: [...adminRoot, "subscribers"] as const,
      queryFn: ({ signal }) => plans.listSubscribers({ signal }),
      meta: { label: "subscribers" },
    }),
};
export const plansResource: CollectionResource<Plan, NewRow<Plan>, Partial<Plan>> = {
  queries: planQueries,
  create: plans.createPlan,
  update: plans.updatePlan,
  remove: plans.deletePlan,
};

export const adsQueries = documentQueries<AdSettings>("ads", ads.getAdSettings, "ad settings");
export const adsResource: DocumentResource<AdSettings, Parameters<typeof ads.updateAdSettings>[0]> = {
  queries: adsQueries,
  update: ads.updateAdSettings,
};

export const streamSiteQueries = documentQueries<StreamSite>("stream-site", site.getStreamSite, "stream site settings");
export const streamSiteResource: DocumentResource<StreamSite, Parameters<typeof site.updateStreamSite>[0]> = {
  queries: streamSiteQueries,
  update: site.updateStreamSite,
};
