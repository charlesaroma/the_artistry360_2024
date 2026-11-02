/* Site Academy Queries */
import { queryOptions, skipToken } from "@tanstack/react-query";

import { getClassPlayback, getTimetable } from "../../services/academy/liveClassesApi";
import type { Id } from "../../services/api/types";
import { siteRoot } from "../keys";

// The public /classes timetable. Studio › Live Classes and the video provider's
// webhook (going live, ending, the recording) both refresh it.
export const academyQueries = {
  all: () => [...siteRoot, "live-classes"] as const,
  timetable: () =>
    queryOptions({
      queryKey: [...academyQueries.all(), "timetable"] as const,
      queryFn: ({ signal }) => getTimetable({ signal }),
      // A class can go live at any moment: check now and then even without live updates.
      refetchInterval: 60_000,
      meta: { label: "the class timetable" },
    }),
  /** Fetched when the player opens, never kept: a signed link expires. */
  playback: (id: Id | undefined) =>
    queryOptions({
      queryKey: [...academyQueries.all(), "playback", id] as const,
      queryFn: id ? ({ signal }) => getClassPlayback(id, { signal }) : skipToken,
      staleTime: 0,
      gcTime: 0,
      retry: false,
    }),
};
