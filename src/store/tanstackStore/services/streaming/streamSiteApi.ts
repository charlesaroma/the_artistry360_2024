/* Stream Site Settings Service */
// The public stream.theartistry360.com reads this document (GET stream/site);
// only the Studio writes it (realm: staff).
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import type { RequestOptions } from "@/store/tanstackStore/services/api/types";
import { createDocument, type DocumentPatch } from "../store/collectionStore";
import type { StreamSite } from "../types";
import { streamSiteSeed } from "@/data/streamSite";

const site = createDocument<StreamSite>("stream-site", streamSiteSeed);

export const getStreamSite = ({ signal }: RequestOptions = {}) => mockApi(site.get, 250, signal);
export const updateStreamSite = (patch: DocumentPatch<StreamSite>) => mockApi(() => site.update(patch));
