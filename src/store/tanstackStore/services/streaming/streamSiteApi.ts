/* Stream Site Settings Service */
// The public stream.theartistry360.com reads this document (GET stream/site);
// only the Studio writes it (realm: admin).
import { mockApi } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import { createDocument, type DocumentPatch } from "../store/collectionStore";
import type { StreamSite } from "../types";
import { streamSiteSeed } from "@/data/streamSite";

const site = createDocument<StreamSite>("stream-site:2", streamSiteSeed);

// Live: `routes.streamSite` (server/src/services/streaming/settings.mjs); a section sent alone is merged into what's saved.
const admin = { realm: "admin" as const };

export const getStreamSite = ({ signal }: RequestOptions = {}) =>
  !useMockApi ? http.get<StreamSite>(routes.streamSite, { ...admin, signal }) : mockApi(site.get, 250, signal);
export const updateStreamSite = (patch: DocumentPatch<StreamSite>) =>
  !useMockApi ? http.patch<StreamSite>(routes.streamSite, patch, admin) : mockApi(() => site.update(patch));
