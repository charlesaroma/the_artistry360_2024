/* Query Client */
import { QueryClient } from "@tanstack/react-query";

/**
 * The one cache for the site and the Studio. Defaults, cache-wide error
 * handling and mutation invalidation all belong here; see
 * docs/14-state-management.md.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
  },
});
