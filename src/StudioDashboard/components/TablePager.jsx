/* Table Pager */
import { ChevronLeft, ChevronRight } from "lucide-react";

import { PAGE_SIZES } from "@/StudioDashboard/lib/usePaging";

const step = "grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-text-primary transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary disabled:cursor-not-allowed disabled:border-white/5 disabled:bg-transparent disabled:text-text-muted disabled:opacity-40";

/**
 * Under every Studio table: "Showing 11–20 of 57", rows per page, and
 * previous / next. A list that fits on the smallest page shows its count only.
 */
export default function TablePager({ paging, noun = "rows" }) {
  const { page, pages, size, total, start, end, setPage, setSize } = paging;
  if (!total) return null;
  const short = total <= PAGE_SIZES[0];
  return (
    <div className="flex flex-col gap-3 border-t border-white/5 bg-black/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-xs text-text-muted" aria-live="polite">
        {short ? `${total} ${noun}` : <>Showing <span className="font-bold tabular-nums text-text-primary">{start + 1}–{end}</span> of <span className="font-bold tabular-nums text-text-primary">{total}</span> {noun}</>}
      </p>
      {!short && (
        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Rows per page
            <select value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-10 rounded-xl border border-white/10 bg-surface-card px-2 text-sm text-text-primary">
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} aria-label="Previous page" className={step}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-16 text-center text-xs tabular-nums text-text-muted">{page + 1} / {pages}</span>
            <button type="button" onClick={() => setPage(page + 1)} disabled={page >= pages - 1} aria-label="Next page" className={step}>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
