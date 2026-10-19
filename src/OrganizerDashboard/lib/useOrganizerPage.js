/* Organiser Page Head */
import { useEffect } from "react";

import { applyHead } from "@/seo/head";
import { pageSeo } from "@/seo/seo";

/** The tab title for an organiser page; the whole dashboard is noindex. */
export function useOrganizerPage(title) {
  useEffect(() => {
    const meta = pageSeo("/organizer");
    applyHead({ ...meta, title: title ? `${title} · Organiser · The Artistry360` : meta.title });
  }, [title]);
}
