/* SEO Hook */
import { useEffect } from "react";

import { applyHead } from "./head";

/**
 * A page's tags once its data is in: useSeo(campaign && campaignSeo(campaign)).
 * Nothing happens while `meta` is empty, so a loading page keeps the last set
 * rather than flashing the defaults.
 */
export function useSeo(meta) {
  const key = meta ? JSON.stringify(meta) : "";
  useEffect(() => {
    if (key) applyHead(JSON.parse(key));
  }, [key]);
}
