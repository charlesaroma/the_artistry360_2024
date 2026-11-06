/* Site Prefetch */
import type { QueryClient } from "@tanstack/react-query";

import { academyQueries } from "./academy";
import { contentQueries } from "./content";
import { profileQueries } from "./talent";
import { ticketQueries } from "./tickets";
import { campaignQueries } from "./voting";

/** What each navbar address shows first, so hovering a link can warm it. */
const BY_PATH: Record<string, () => { queryKey: readonly unknown[] }[]> = {
  "/": () => [contentQueries.events()],
  "/classes": () => [contentQueries.classes(), academyQueries.timetable()],
  "/profile": () => [profileQueries.list()],
  "/gallery": () => [contentQueries.gallery()],
  "/voting": () => [campaignQueries.list()],
  "/tickets": () => [ticketQueries.list()],
};

export function prefetchSitePath(queryClient: QueryClient, path: string) {
  for (const options of BY_PATH[path]?.() ?? []) {
    queryClient.query(options as Parameters<QueryClient["query"]>[0]).catch(() => {});
  }
}
