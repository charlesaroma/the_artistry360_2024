/* Site Talent Queries */
import { queryOptions, skipToken } from "@tanstack/react-query";

import { getProfile, listProfiles } from "../../services/talent/profilesApi";
import { siteRoot } from "../keys";

export const profileQueries = {
  all: () => [...siteRoot, "profiles"] as const,
  list: () =>
    queryOptions({
      queryKey: [...profileQueries.all(), "list"] as const,
      queryFn: ({ signal }) => listProfiles({ signal }),
      meta: { label: "profiles" },
    }),
  // Waits for an id; an unknown one is a 404 the page redirects on, not a retry.
  detail: (id: string | undefined) =>
    queryOptions({
      queryKey: [...profileQueries.all(), "detail", id] as const,
      queryFn: id ? ({ signal }) => getProfile(id, { signal }) : skipToken,
      retry: false,
      meta: { label: "this profile" },
    }),
};
