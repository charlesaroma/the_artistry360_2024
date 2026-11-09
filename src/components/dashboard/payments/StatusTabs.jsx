/* Payment Status Tabs */
import { PAYMENT_STATUS } from "./paymentFields";

const TABS = [{ id: "all", label: "All" }, ...Object.entries(PAYMENT_STATUS).map(([id, s]) => ({ id, label: s.label }))];

/** All / Completed / Pending / Failed / Abandoned / Reversed, each with how many it would show. */
export default function StatusTabs({ value, counts, onChange }) {
  return (
    <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${value === t.id ? "border-brand bg-brand/15 text-brand" : "border-border-subtle text-text-secondary hover:text-text-primary"}`}
        >
          {t.label}
          {/* How many rows this tab would show. */}
          <span className="rounded-full bg-white/5 px-2 text-xs tabular-nums">{counts[t.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
