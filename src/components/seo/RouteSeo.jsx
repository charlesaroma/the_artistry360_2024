/* Route SEO */
import { useLocation } from "react-router-dom";

import { pageSeo } from "@/seo/seo";
import { useSeo } from "@/seo/useSeo";

/**
 * Fixed and private pages, from the path alone (src/seo/seo.js). Detail
 * pages (a campaign, a profile, an article) and the 404 set their own with
 * useSeo once they know what they show.
 */
export default function RouteSeo() {
  const { pathname } = useLocation();
  useSeo(pageSeo(pathname));
  return null;
}
