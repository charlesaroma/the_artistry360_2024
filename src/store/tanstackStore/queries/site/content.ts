/* Site Content Queries */
import { queryOptions } from "@tanstack/react-query";

import { getClasses } from "../../services/content/classesApi";
import { listEvents } from "../../services/content/eventsApi";
import { getGallery } from "../../services/content/galleryApi";
import { siteRoot } from "../keys";

export const contentQueries = {
  classes: () =>
    queryOptions({ queryKey: [...siteRoot, "classes"] as const, queryFn: ({ signal }) => getClasses({ signal }), meta: { label: "classes" } }),
  events: () =>
    queryOptions({ queryKey: [...siteRoot, "events"] as const, queryFn: ({ signal }) => listEvents({ signal }), meta: { label: "news and events" } }),
  gallery: () =>
    queryOptions({ queryKey: [...siteRoot, "gallery"] as const, queryFn: ({ signal }) => getGallery({ signal }), meta: { label: "the gallery" } }),
};
