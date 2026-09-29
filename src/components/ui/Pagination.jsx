/* Pagination */
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/utils/cn";

/** Pages to show: first, last, and two either side of the current one. */
function pagesToShow(page, count) {
  const set = new Set([1, count, page - 2, page - 1, page, page + 1, page + 2]);
  return [...set].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
}

/**
 * Numbered pages. The page lives in the URL (the parent passes `onPage`),
 * so Back and shared links land on the same page. Hidden with one page.
 */
export default function Pagination({ page, pageCount, onPage, label = "Pages" }) {
  if (pageCount <= 1) return null;
  const pages = pagesToShow(page, pageCount);
  const btn = "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition-colors disabled:opacity-30";
  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-1">
      <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page" className={cn(btn, "hover:bg-white/8")}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-text-muted" aria-hidden="true">…</span>}
          <button
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={cn(btn, p === page ? "bg-brand text-black" : "text-text-secondary hover:bg-white/8 hover:text-text-primary")}
          >
            {p}
          </button>
        </span>
      ))}
      <button type="button" onClick={() => onPage(page + 1)} disabled={page >= pageCount} aria-label="Next page" className={cn(btn, "hover:bg-white/8")}>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
