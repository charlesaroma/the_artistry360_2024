/* Studio Streaming Queries */
// Everything here is what stream.theartistry360.com shows; see section 11 of
// docs/14-state-management.md for how an edit reaches that site.
import { queryOptions, useMutation } from "@tanstack/react-query";

import * as ads from "../../services/streaming/adsApi";
import * as advisoriesApi from "../../services/streaming/advisoriesApi";
import * as categories from "../../services/streaming/categoriesApi";
import * as payments from "../../services/streaming/paymentsApi";
import * as plans from "../../services/streaming/plansApi";
import * as site from "../../services/streaming/streamSiteApi";
import * as titles from "../../services/streaming/titlesApi";
import * as types from "../../services/streaming/typesApi";
import type { AdSettings, Advisory, Category, Plan, StreamSite, Title, VideoType } from "../../services/types";
import type { Id } from "../../services/api/types";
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

export const advisoryQueries = collectionQueries<Advisory>("advisories", advisoriesApi.listAdvisories, {
  staleTime: Infinity,
  label: "content warnings",
});
export const advisoriesResource: CollectionResource<Advisory, { name: string }, { name: string }> = {
  queries: advisoryQueries,
  create: advisoriesApi.createAdvisory,
  update: advisoriesApi.updateAdvisory,
  remove: advisoriesApi.deleteAdvisory,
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
  /** Streaming money in (subscriptions, renewals, pay-per-view). Finance role. */
  payments: () =>
    queryOptions({
      queryKey: [...adminRoot, "stream-payments"] as const,
      queryFn: ({ signal }) => payments.listStreamPayments({ signal }),
      meta: { label: "streaming transactions" },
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

/**
 * A series' seasons and episodes. Each write saves at once (episodes carry
 * their own uploads, so they can't wait for the title form's Save) and
 * refreshes the library. The editor shows errors inline.
 */
export function useSeriesEditor(titleId: Id) {
  // One mutation runs whichever action is passed, so every write shares the
  // same refresh and one busy flag.
  const write = useMutation({
    mutationFn: (action: () => Promise<unknown>) => action(),
    meta: { invalidates: [titleQueries.all()], handlesErrors: true },
  });
  const run = (action: () => Promise<unknown>) => write.mutateAsync(action);
  return {
    addSeason: () => run(() => titles.addSeason(titleId)),
    renameSeason: (n: number, name: string) => run(() => titles.renameSeason(titleId, n, name)),
    removeSeason: (n: number) => run(() => titles.removeSeason(titleId, n)),
    addEpisode: (seasonNo: number, data: titles.EpisodeInput) =>
      run(() => titles.addEpisode(titleId, seasonNo, data)) as Promise<{ title: Title; episodeId: Id }>,
    updateEpisode: (episodeId: Id, data: Partial<titles.EpisodeInput>) => run(() => titles.updateEpisode(titleId, episodeId, data)),
    deleteEpisode: (episodeId: Id) => run(() => titles.deleteEpisode(titleId, episodeId)),
    busy: write.isPending,
  };
}

export const createSeries = titles.createSeries;
