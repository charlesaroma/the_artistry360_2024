/* Site Talent Queries */
import { keepPreviousData, queryOptions, skipToken } from "@tanstack/react-query";

import { getProfile, listProfiles } from "../../services/talent/profilesApi";
import { listMonologues } from "../../services/talent/monologuesApi";
import { siteRoot } from "../keys";

export const profileQueries = {
  all: () => [...siteRoot, "profiles"] as const,
  // One page of the roster. The previous page stays on screen while the next
  // loads, so paging never flashes empty.
  list: (page = 1) =>
    queryOptions({
      queryKey: [...profileQueries.all(), "list", { page }] as const,
      queryFn: ({ signal }) => listProfiles({ page, signal }),
      placeholderData: keepPreviousData,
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
  // A talent's showcase clips. Shares the profiles root, so a Studio edit
  // that refreshes profiles refreshes these too.
  monologues: (talentId: string | undefined) =>
    queryOptions({
      queryKey: [...profileQueries.all(), "monologues", talentId] as const,
      queryFn: talentId ? ({ signal }) => listMonologues(talentId, { signal }) : skipToken,
      meta: { label: "monologues" },
    }),
};
