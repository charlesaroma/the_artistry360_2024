/* Studio Page Mark */
import { useEffect } from "react";

import { applyHead } from "@/seo/head";
import { pageSeo } from "@/seo/seo";

/**
 * Marks the page as Studio while mounted, on <html> so dialogs portalled to
 * <body> are covered too. index.css keeps Studio buttons square under it;
 * the website's buttons are pills. The Studio is never indexed: its head
 * says noindex ("Studio · The Artistry360").
 */
export function useStudioPage() {
  useEffect(() => {
    document.documentElement.dataset.app = "studio";
    applyHead(pageSeo("/studio"));
    return () => delete document.documentElement.dataset.app;
  }, []);
}
