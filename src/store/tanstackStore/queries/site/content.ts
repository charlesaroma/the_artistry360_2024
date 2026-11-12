/* Site Content Queries */
import { queryOptions } from "@tanstack/react-query";

import { getClasses } from "../../services/content/classesApi";
import { getCommunity } from "../../services/content/communityApi";
import { getEvent, listEvents } from "../../services/content/eventsApi";
import { getGallery } from "../../services/content/galleryApi";
import { siteRoot } from "../keys";

export const contentQueries = {
  classes: () =>
    queryOptions({ queryKey: [...siteRoot, "classes"] as const, queryFn: ({ signal }) => getClasses({ signal }), meta: { label: "classes" } }),
  events: () =>
    queryOptions({ queryKey: [...siteRoot, "events"] as const, queryFn: ({ signal }) => listEvents({ signal }), meta: { label: "news and events" } }),
  event: (id?: string) =>
    queryOptions({
      queryKey: [...siteRoot, "events", id] as const,
      queryFn: ({ signal }) => (id ? getEvent(id, { signal }) : Promise.resolve(null)),
      enabled: Boolean(id),
      meta: { label: "event details" },
    }),
  community: () =>
    queryOptions({ queryKey: [...siteRoot, "community"] as const, queryFn: ({ signal }) => getCommunity({ signal }), staleTime: 5 * 60_000, retry: 1, throwOnError: false, meta: { label: "the community link" } }),
  gallery: () =>
    queryOptions({ queryKey: [...siteRoot, "gallery"] as const, queryFn: ({ signal }) => getGallery({ signal }), meta: { label: "the gallery" } }),
};
