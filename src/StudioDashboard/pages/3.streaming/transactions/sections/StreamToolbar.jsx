/* Stream Transactions Toolbar */
import { Download, Search } from "lucide-react";

import StatusTabs from "@/StudioDashboard/components/payments/StatusTabs";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { STREAM_KIND } from "./streamPaymentFields";

export default function StreamToolbar({ filters, onChange, counts, onExport }) {
  // One change handler per control; the page splits status off into the URL.
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="mb-6 flex flex-col gap-4">
      <StatusTabs value={filters.status} counts={counts} onChange={(status) => onChange({ ...filters, status })} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input type="search" value={filters.q} onChange={set("q")} placeholder="Reference, viewer, email, plan or title" className="input min-h-11 rounded-xl pl-11" />
        </label>
        <StudioSelect aria-label="Type" value={filters.kind} onChange={set("kind")} wrapperClassName="md:w-52">
          <option value="">All types</option>
          {Object.entries(STREAM_KIND).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </StudioSelect>
        <StudioSelect aria-label="Channel" value={filters.channel} onChange={set("channel")} wrapperClassName="md:w-44">
          <option value="">Web and app</option>
          <option value="web">Web (PesaPal)</option>
          <option value="app">App stores</option>
        </StudioSelect>
        {/* Exports exactly the rows the filters show. */}
        <button type="button" onClick={onExport} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 text-sm font-bold text-text-primary hover:bg-surface-card">
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </button>
      </div>
    </div>
  );
}
