/* Bookings Bulk Bar */
import { FileDown, Trash2, X } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { BOOKING_STATUSES } from "./bookingStatus";

/** Shown while requests are selected: set status, export, delete, clear. */
export default function BulkBar({ count, busy, onStatus, onExport, onDelete, onClear }) {
  if (!count) return null;
  return (
    // Sticks to the top of the page while scrolling through a long selection.
    <div role="region" aria-label="Selected requests" className="sticky top-2 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-brand/30 bg-surface-elevated/95 p-2 pl-4 shadow-xl backdrop-blur-xl">
      <p className="mr-auto text-sm font-semibold text-text-primary"><span className="text-brand">{count}</span> selected</p>
      <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted">
        Mark as
        <StudioSelect
          // Always shows Choose: picking a status applies it, then the select resets.
          value=""
          disabled={busy}
          onChange={(e) => e.target.value && onStatus(e.target.value)}
          wrapperClassName="w-auto"
          className="py-2 text-xs normal-case tracking-normal"
        >
          <option value="">Choose…</option>
          {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </StudioSelect>
      </label>
      <button type="button" onClick={onExport} className="btn btn-ghost min-h-10 px-4"><FileDown className="h-4 w-4" aria-hidden="true" /> Export PDF</button>
      <button type="button" onClick={onDelete} disabled={busy} className="btn btn-danger min-h-10 px-4"><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete</button>
      <button type="button" onClick={onClear} aria-label="Clear selection" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-text-muted hover:bg-white/8 hover:text-text-primary">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
