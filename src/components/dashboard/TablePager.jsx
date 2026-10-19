/* Table Pager */
import { ChevronLeft, ChevronRight } from "lucide-react";

import { PAGE_SIZES } from "@/components/dashboard/usePaging";

const step = "grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-text-primary transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-transparent disabled:text-text-muted disabled:opacity-40";

/**
 * Above every Studio table, inside its card: "Showing 11–20 of 57" and rows
 * per page, so the reader sets how much they see before reading. A list that
 * fits on the smallest page shows its count only.
 */
export function TableSummary({ paging, noun = "rows" }) {
  const { size, total, start, end, setSize } = paging;
  if (!total) return null;
  // Fits on the smallest page: no range and no size picker, just the count.
  const short = total <= PAGE_SIZES[0];
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-white/5 px-4 py-2 sm:px-6">
      <p className="text-xs text-text-muted" aria-live="polite">
        {short ? (
          <><span className="font-bold tabular-nums text-text-primary">{total}</span> {noun}</>
        ) : (
          <>Showing <span className="font-bold tabular-nums text-text-primary">{start + 1}–{end}</span> of <span className="font-bold tabular-nums text-text-primary">{total}</span> {noun}</>
        )}
      </p>
      {!short && (
        <label className="flex items-center gap-2 text-xs text-text-muted">
          Rows per page
          <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-9 rounded-lg border border-white/10 bg-surface-card px-2 text-sm text-text-primary">
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

/** Under the table: previous / next, only when there is more than one page. */
export default function TablePager({ paging }) {
  const { page, pages, setPage } = paging;
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-end gap-3 border-t border-white/5 px-4 py-3 sm:px-6">
      <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} aria-label="Previous page" className={step}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="min-w-24 text-center text-xs text-text-muted">
        Page <span className="font-bold tabular-nums text-text-primary">{page + 1}</span> of <span className="tabular-nums">{pages}</span>
      </span>
      <button type="button" onClick={() => setPage(page + 1)} disabled={page >= pages - 1} aria-label="Next page" className={step}>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
