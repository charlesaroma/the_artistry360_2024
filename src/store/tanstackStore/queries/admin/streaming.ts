/* Studio Streaming Queries */
// Everything here is what stream.theartistry360.com shows; see section 11 of
// docs/14-state-management.md for how an edit reaches that site.
import { queryOptions, useMutation } from "@tanstack/react-query";

import * as ads from "../../services/streaming/adsApi";
import * as comments from "../../services/streaming/commentsApi";
import * as billingPeriods from "../../services/streaming/billingPeriodsApi";
import * as advisoriesApi from "../../services/streaming/advisoriesApi";
import * as peopleApi from "../../services/streaming/peopleApi";
import * as categories from "../../services/streaming/categoriesApi";
import * as payments from "../../services/streaming/paymentsApi";
import * as plans from "../../services/streaming/plansApi";
import * as site from "../../services/streaming/streamSiteApi";
import * as titles from "../../services/streaming/titlesApi";
import * as types from "../../services/streaming/typesApi";
import type { AdSettings, Advisory, BillingPeriod, Category, Person, Plan, StreamSite, Title, VideoType } from "../../services/types";
import type { Id } from "../../services/api/types";
import type { NewRow } from "../../services/store/collectionStore";
import { notify } from "../../notices";
import { adminRoot } from "../keys";
import { collectionQueries, documentQueries, type CollectionResource, type DocumentResource } from "./collection";

/** Premiere pricing, editable billing periods and pay-per-view defaults are on (demo mode, or the API has them). */
export { pricingV2 } from "../../services/api/config";
/** The saved cast & crew list is on (demo mode, or the API has `streaming/people`). */
export { streamingPeople } from "../../services/api/config";

export const titleQueries = collectionQueries<Title>("titles", titles.listTitles, { label: "the library" });
export const titlesResource: CollectionResource<Title, Partial<Title> & { title: string }, Partial<Title>> = {
  noun: "Title",
  queries: titleQueries,
  create: titles.createTitle,
  update: titles.updateTitle,
  remove: titles.deleteTitle,
};


/** The saved cast & crew list (Streaming › People), picked from in a title's Cast and Crew. */
export const peopleQueries = collectionQueries<Person>("people", peopleApi.listPeople, { label: "the cast & crew list" });
export const peopleResource: CollectionResource<Person, Omit<Person, "id">, Partial<Omit<Person, "id">>> = {
  noun: "Person",
  queries: peopleQueries,
  create: peopleApi.createPerson,
  update: peopleApi.updatePerson,
  remove: peopleApi.deletePerson,
};

/**
 * Many names at once (the People page's "Add many"): one create each, in turn. Names already on the list are
 * skipped, not errors. One toast for the lot.
 */
export function useAddPeople() {
  return useMutation({
    mutationFn: async (rows: Omit<Person, "id">[]) => {
      let added = 0;
      const skipped: string[] = [];
      for (const row of rows) {
        try {
          await peopleApi.createPerson(row);
          added++;
        } catch {
          skipped.push(row.name);
        }
      }
      return { added, skipped };
    },
    meta: {
      invalidates: [peopleQueries.all()],
      handlesErrors: true,
      success: (data) => {
        const { added } = data as { added: number };
        return added ? `${added} ${added === 1 ? "person" : "people"} added` : undefined;
      },
    },
  });
}

// Types and categories change only when admins edit them, and every edit
// invalidates them. Infinity, not "static": a static query is never
// refetched, even by invalidateQueries, so edits would not show.
export const typeQueries = collectionQueries<VideoType>("types", types.listTypes, { staleTime: Infinity, label: "video types" });
export const typesResource: CollectionResource<VideoType, { name: string }, { name: string }> = {
  noun: "Video type",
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
  noun: "Category",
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
  noun: "Content warning",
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
  noun: "Plan",
  queries: planQueries,
  create: plans.createPlan,
  update: plans.updatePlan,
  remove: plans.deletePlan,
};

export const billingPeriodQueries = collectionQueries<BillingPeriod>("billing-periods", billingPeriods.listBillingPeriods, { staleTime: Infinity, label: "billing periods" });
export const billingPeriodsResource: CollectionResource<BillingPeriod, NewRow<BillingPeriod>, Partial<BillingPeriod>> = {
  noun: "Billing period",
  queries: billingPeriodQueries,
  create: billingPeriods.createBillingPeriod,
  update: billingPeriods.updateBillingPeriod,
  remove: billingPeriods.deleteBillingPeriod,
  handlesErrors: true,
};

export const adsQueries = documentQueries<AdSettings>("ads", ads.getAdSettings, "ad settings");
export const adsResource: DocumentResource<AdSettings, Parameters<typeof ads.updateAdSettings>[0]> = {
  saved: "Ad settings saved",
  queries: adsQueries,
  update: ads.updateAdSettings,
};

export const streamSiteQueries = documentQueries<StreamSite>("stream-site", site.getStreamSite, "stream site settings");
export const streamSiteResource: DocumentResource<StreamSite, Parameters<typeof site.updateStreamSite>[0]> = {
  saved: "Stream site saved",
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
  // One mutation for every action, so each confirms with its own words.
  const run = async <R,>(action: () => Promise<R>, done: string) => {
    const result = (await write.mutateAsync(action)) as R;
    notify(done, { tone: "success" });
    return result;
  };
  return {
    addSeason: () => run(() => titles.addSeason(titleId), "Season added"),
    renameSeason: (n: number, name: string) => run(() => titles.renameSeason(titleId, n, name), "Season renamed"),
    removeSeason: (n: number) => run(() => titles.removeSeason(titleId, n), "Season deleted"),
    addEpisode: (seasonNo: number, data: titles.EpisodeInput) =>
      run(() => titles.addEpisode(titleId, seasonNo, data), "Episode added") as Promise<{ title: Title; episodeId: Id }>,
    updateEpisode: (episodeId: Id, data: Partial<titles.EpisodeInput>) => run(() => titles.updateEpisode(titleId, episodeId, data), "Episode updated"),
    deleteEpisode: (episodeId: Id) => run(() => titles.deleteEpisode(titleId, episodeId), "Episode deleted"),
    busy: write.isPending,
  };
}

export const createSeries = titles.createSeries;

/* Comments (moderation): ["admin", "comments", status] */
export const studioCommentQueries = {
  list: (status: comments.CommentFilter) =>
    queryOptions({
      queryKey: [...adminRoot, "comments", status] as const,
      queryFn: ({ signal }) => comments.listComments(status, { signal }),
      meta: { label: "comments" },
    }),
};
export const setCommentHidden = comments.setHidden;
export const deleteStudioComment = comments.deleteComment;
export type { CommentFilter, StudioComment } from "../../services/streaming/commentsApi";
