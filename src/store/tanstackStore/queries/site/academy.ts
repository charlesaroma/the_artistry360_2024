/* Site Academy Queries */
import { queryOptions } from "@tanstack/react-query";

import { listUpcomingClasses } from "../../services/academy/liveClassesApi";
import { siteRoot } from "../keys";

// The public /classes timetable. Studio › Live Classes invalidates it on save.
export const academyQueries = {
  all: () => [...siteRoot, "live-classes"] as const,
  upcoming: () =>
    queryOptions({
      queryKey: [...academyQueries.all(), "upcoming"] as const,
      queryFn: ({ signal }) => listUpcomingClasses({ signal }),
      meta: { label: "the class timetable" },
    }),
};
