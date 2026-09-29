/* Studio Prefetch */
import type { QueryClient } from "@tanstack/react-query";

import { overviewQueries } from "./overview";
import { adsQueries, categoryQueries, planQueries, reelQueries, streamSiteQueries, titleQueries, typeQueries } from "./streaming";
import { campaignQueries } from "./voting";
import { bookingQueries, galleryQueries, liveClassQueries, newsQueries, talentQueries } from "./website";

/** What each sidebar address shows first, so hovering a link can warm it. */
const BY_PATH: Record<string, () => { queryKey: readonly unknown[] }[]> = {
  "/studio": () => [overviewQueries.summary()],
  "/studio/streaming": () => [titleQueries.list(), typeQueries.list()],
  "/studio/streaming/reels": () => [reelQueries.list(), titleQueries.list()],
  "/studio/streaming/catalog": () => [titleQueries.list(), typeQueries.list(), categoryQueries.list()],
  "/studio/streaming/subscriptions": () => [planQueries.list(), planQueries.subscribers()],
  "/studio/streaming/ads": () => [adsQueries.doc()],
  "/studio/streaming/site": () => [streamSiteQueries.doc(), titleQueries.list()],
  "/studio/talent": () => [talentQueries.list()],
  "/studio/bookings": () => [bookingQueries.list()],
  "/studio/news": () => [newsQueries.list()],
  "/studio/gallery": () => [galleryQueries.list()],
  "/studio/live-classes": () => [liveClassQueries.list()],
  "/studio/voting": () => [campaignQueries.list(), campaignQueries.stats()],
};

export function prefetchStudioPath(queryClient: QueryClient, path: string) {
  for (const options of BY_PATH[path]?.() ?? []) {
    // Warming only: a failure here shows on the page itself if it recurs.
    queryClient.query(options as Parameters<QueryClient["query"]>[0]).catch(() => {});
  }
}
