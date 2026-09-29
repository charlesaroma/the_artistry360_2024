/* Stream Site Settings Service */
// The public stream.theartistry360.com reads this document (GET stream/site).
import { mockApi } from "@/store/tanstackStore/services/api/mock";
import { createDocument } from "../store/collectionStore";
import { streamSiteSeed } from "@/data/streamSite";

const site = createDocument("stream-site", streamSiteSeed);

export const getStreamSite = () => mockApi(site.get);
export const updateStreamSite = (patch) => mockApi(() => site.update(patch));
