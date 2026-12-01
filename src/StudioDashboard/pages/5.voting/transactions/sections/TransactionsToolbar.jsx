/* Transactions Toolbar */
import { Download, Search } from "lucide-react";

import Select from "@/components/dashboard/Select";
import { votingRegistration } from "@/store/tanstackStore/queries/admin";
import StatusTabs from "@/components/dashboard/payments/StatusTabs";

export default function TransactionsToolbar({ filters, onChange, campaigns, counts, onExport }) {
  // One change handler per control; the page decides which filters go in the URL.
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="mb-6 flex flex-col gap-4">
      <StatusTabs value={filters.status} counts={counts} onChange={(status) => onChange({ ...filters, status })} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input type="search" value={filters.q} onChange={set("q")} placeholder="Reference, campaign or contestant" className="input min-h-11 rounded-xl pl-11" />
        </label>
        <Select aria-label="Campaign" value={filters.campaign} onChange={set("campaign")} wrapperClassName="md:w-64">
          <option value="">All campaigns</option>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </Select>
        <Select aria-label="Type" value={filters.kind} onChange={set("kind")} wrapperClassName="md:w-44">
          <option value="">{votingRegistration ? "All types" : "Votes and VIP"}</option>
          <option value="votes">Votes</option>
          <option value="vip">VIP packages</option>
          {votingRegistration && <option value="registration">Registration fees</option>}
        </Select>
        {/* Exports exactly the rows the filters show. */}
        <button type="button" onClick={onExport} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 text-sm font-bold text-text-primary hover:bg-surface-card">
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </button>
      </div>
    </div>
  );
}
