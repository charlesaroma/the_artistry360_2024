/* Bookings Toolbar */
import { Search } from "lucide-react";

import { cn } from "@/utils/cn";
import { BOOKING_STATUSES } from "./bookingStatus";

/** Status tabs with counts, and a search over name, contact, organisation and talent IDs. */
export default function BookingsToolbar({ status, onStatus, counts, search, onSearch }) {
  const tabs = [{ value: "all", label: "All" }, ...BOOKING_STATUSES];
  return (
    <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto rounded-full border border-border-default bg-surface-card/60 p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={status === t.value}
            onClick={() => onStatus(t.value)}
            className={cn(
              "min-h-9 shrink-0 cursor-pointer rounded-full px-4 text-xs font-bold uppercase tracking-widest transition-colors",
              status === t.value ? "bg-brand text-black" : "text-text-muted hover:text-text-primary",
            )}
          >
            {/* Count beside each label. */}
            {t.label} <span className="tabular-nums opacity-70">{counts[t.value] ?? 0}</span>
          </button>
        ))}
      </div>
      <label className="relative block lg:w-80">
        <span className="sr-only">Search requests</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Name, email, organisation, T-001…" className="input pl-9" />
      </label>
    </div>
  );
}
