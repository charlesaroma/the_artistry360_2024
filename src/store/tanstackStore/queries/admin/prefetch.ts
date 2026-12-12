/* Studio Prefetch */
import type { QueryClient } from "@tanstack/react-query";

import { inboxQueries } from "./inbox";
import { overviewQueries } from "./overview";
import { adsQueries, categoryQueries, peopleQueries, planQueries, streamSiteQueries, titleQueries, typeQueries } from "./streaming";
import { campaignQueries, organiserRequestQueries } from "./voting";
import { bookingQueries, galleryQueries, newsQueries, talentQueries } from "./website";

/** What each sidebar address shows first, so hovering a link can warm it. */
const BY_PATH: Record<string, () => { queryKey: readonly unknown[] }[]> = {
  "/studio": () => [overviewQueries.summary()],
  "/studio/notifications": () => [inboxQueries.list()],
  "/studio/streaming": () => [titleQueries.list(), typeQueries.list()],
  "/studio/streaming/catalog": () => [titleQueries.list(), typeQueries.list(), categoryQueries.list()],
  "/studio/streaming/subscriptions": () => [planQueries.list(), planQueries.subscribers()],
  "/studio/streaming/ads": () => [adsQueries.doc()],
  "/studio/streaming/people": () => [peopleQueries.list(), titleQueries.list()],
  "/studio/streaming/site": () => [streamSiteQueries.doc(), titleQueries.list()],
  "/studio/talent": () => [talentQueries.list()],
  "/studio/bookings": () => [bookingQueries.list()],
  "/studio/news": () => [newsQueries.list()],
  "/studio/gallery": () => [galleryQueries.list()],
  // Live classes are a later phase.
  // "/studio/live-classes": () => [liveClassQueries.list()],
  "/studio/voting": () => [campaignQueries.stats(), campaignQueries.list(), organiserRequestQueries.list()],
  "/studio/voting/campaigns": () => [campaignQueries.list()],
  "/studio/voting/requests": () => [organiserRequestQueries.list()],
  "/studio/voting/revenue": () => [campaignQueries.list()],
  "/studio/voting/transactions": () => [campaignQueries.orders()],
};

export function prefetchStudioPath(queryClient: QueryClient, path: string) {
  for (const options of BY_PATH[path]?.() ?? []) {
    // Warming only: a failure here shows on the page itself if it recurs.
    queryClient.query(options as Parameters<QueryClient["query"]>[0]).catch(() => {});
  }
}
