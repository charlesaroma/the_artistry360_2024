/* Studio Overview Queries */
import { queryOptions } from "@tanstack/react-query";

import { getOverview } from "../../services/studio/overviewApi";
import { staffRoot } from "../keys";

export const overviewQueries = {
  all: () => [...staffRoot, "overview"] as const,
  // Always fresh on arrival: it summarises everything else.
  summary: () =>
    queryOptions({
      queryKey: overviewQueries.all(),
      queryFn: ({ signal }) => getOverview({ signal }),
      staleTime: 0,
      meta: { label: "the overview" },
    }),
};
