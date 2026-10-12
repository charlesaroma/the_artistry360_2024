/* Transactions Toolbar */
import { Download, Search } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { PAYMENT_STATUS } from "./paymentFields";

const TABS = [{ id: "all", label: "All" }, ...Object.entries(PAYMENT_STATUS).map(([id, s]) => ({ id, label: s.label }))];

export default function TransactionsToolbar({ filters, onChange, campaigns, counts, onExport }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="mb-6 flex flex-col gap-4">
      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={filters.status === t.id}
            onClick={() => onChange({ ...filters, status: t.id })}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors ${filters.status === t.id ? "border-brand bg-brand/15 text-brand" : "border-border-subtle text-text-secondary hover:text-text-primary"}`}
          >
            {t.label}
            <span className="rounded-full bg-white/5 px-2 text-xs tabular-nums">{counts[t.id] ?? 0}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input type="search" value={filters.q} onChange={set("q")} placeholder="Reference, campaign or contestant" className="input min-h-11 rounded-xl pl-11" />
        </label>
        <StudioSelect aria-label="Campaign" value={filters.campaign} onChange={set("campaign")} wrapperClassName="md:w-64">
          <option value="">All campaigns</option>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </StudioSelect>
        <StudioSelect aria-label="Type" value={filters.kind} onChange={set("kind")} wrapperClassName="md:w-44">
          <option value="">Votes and VIP</option>
          <option value="votes">Votes</option>
          <option value="vip">VIP packages</option>
        </StudioSelect>
        <button type="button" onClick={onExport} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 text-sm font-bold text-text-primary hover:bg-surface-card">
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </button>
      </div>
    </div>
  );
}
