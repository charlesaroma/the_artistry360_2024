/* Library Toolbar */
import { Search } from "lucide-react";

import Select from "@/components/dashboard/Select";
import { PUBLISH_STATUS } from "@/utils/streaming";

// Search and the two filters above the library table. State lives in LibraryPanel.
export default function LibraryToolbar({ types, search, onSearch, type, onType, status, onStatus }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <label className="relative min-w-0 basis-full md:basis-72 md:flex-1">
        <span className="sr-only">Search titles</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search titles, cast or crew" className="input pl-11" />
      </label>
      <Select aria-label="Filter by type" value={type} onChange={(e) => onType(e.target.value)} wrapperClassName="min-w-36 flex-1 md:flex-none" className="py-2.5">
        <option value="all">All types</option>
        {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </Select>
      <Select aria-label="Filter by status" value={status} onChange={(e) => onStatus(e.target.value)} wrapperClassName="min-w-36 flex-1 md:flex-none" className="py-2.5">
        <option value="all">All statuses</option>
        {Object.entries(PUBLISH_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
      </Select>
    </div>
  );
}
