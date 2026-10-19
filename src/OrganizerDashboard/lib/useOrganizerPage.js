/* Organiser Page Head */
import { useEffect } from "react";

import { applyHead } from "@/seo/head";
import { pageSeo } from "@/seo/seo";

/** The tab title for a Campaign Manager page; the workspace is noindex. */
export function useOrganizerPage(title) {
  useEffect(() => {
    const meta = pageSeo("/organizer");
    applyHead({ ...meta, title: title ? `${title} · Campaign Manager · The Artistry360` : meta.title });
  }, [title]);
}
