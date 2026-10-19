/* Talent Filters */
import { Search } from "lucide-react";

import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { useOptionLists } from "@/store/tanstackStore/queries/admin";
import { AVAILABILITY } from "@/utils/talent";

/** Search plus three dropdowns; each narrows the table below. */
export default function TalentFilters({ filters, onChange, shown, total }) {
  const { disciplineGroups } = useOptionLists();
  // One change handler per control; the page holds the filter state.
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-card/60 p-3 lg:flex-row lg:items-center">
      <label className="relative block flex-1">
        <span className="sr-only">Search talent</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
        <input type="search" value={filters.q} onChange={set("q")} placeholder="Name, T-001, skill, city…" className="input pl-9" />
      </label>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex">
        <StudioSelect value={filters.role} onChange={set("role")} aria-label="Filter by discipline" className="py-2.5 lg:w-56">
          <option value="">All disciplines</option>
          {disciplineGroups.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.roles.map((r) => <option key={r} value={r}>{r}</option>)}
            </optgroup>
          ))}
        </StudioSelect>
        <StudioSelect value={filters.availability} onChange={set("availability")} aria-label="Filter by availability" className="py-2.5 lg:w-44">
          <option value="">Any availability</option>
          {AVAILABILITY.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </StudioSelect>
        <StudioSelect value={filters.visibility} onChange={set("visibility")} aria-label="Filter by website visibility" className="py-2.5 lg:w-44">
          <option value="">Any visibility</option>
          <option value="published">On the website</option>
          <option value="hidden">Hidden</option>
        </StudioSelect>
      </div>
      {/* How many match, announced as the filters change. */}
      <p className="shrink-0 text-xs tabular-nums text-text-muted lg:w-20 lg:text-right" aria-live="polite">{shown} of {total}</p>
    </div>
  );
}
