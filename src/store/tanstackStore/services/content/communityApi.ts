/* Community Links Service (public) */
// The WhatsApp Channel and Group the Studio sets under Streaming > Stream site. The main website shows them too, so
// there is one place to edit. Read with no token (the document is public: stream.theartistry360.com reads it the
// same way), so the Studio's and the stream site's sign-ins are never involved.
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { RequestOptions } from "../api/types";
import type { StreamSite } from "../types";
import { getStreamSite } from "../streaming/streamSiteApi";

export type Community = StreamSite["community"];

export async function getCommunity({ signal }: RequestOptions = {}): Promise<Community> {
  // Demo mode reads the same demo document the Studio edits, so a change there shows here.
  const site = !useMockApi ? await http.get<Pick<StreamSite, "community">>(routes.streamSite, { signal }) : await getStreamSite({ signal });
  return site.community;
}
