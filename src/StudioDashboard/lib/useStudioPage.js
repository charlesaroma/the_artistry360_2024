/* Studio Page Mark */
import { useEffect } from "react";

/**
 * Marks the page as Studio while mounted, on <html> so dialogs portalled to
 * <body> are covered too. index.css keeps Studio buttons square under it;
 * the website's buttons are pills.
 */
export function useStudioPage() {
  useEffect(() => {
    document.documentElement.dataset.app = "studio";
    return () => delete document.documentElement.dataset.app;
  }, []);
}
