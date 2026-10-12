/* Studio Breadcrumb */
import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import { currentNav } from "@/StudioDashboard/lib/navLookup";

/**
 * Where you are: "Voting › Campaigns". The brand lives once, by the logo in
 * the sidebar; the header says which page this is. On phones only the page
 * name shows, beside the menu button.
 */
export default function StudioBreadcrumb() {
  const { pathname } = useLocation();
  const here = currentNav(pathname);
  const page = here?.item.label ?? "Studio";
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-2 text-sm">
        {here?.group && (
          <li className="hidden items-center gap-2 text-text-muted sm:flex">
            {here.group}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </li>
        )}
        <li aria-current="page" className="truncate font-bold text-text-primary">{page}</li>
      </ol>
    </nav>
  );
}
