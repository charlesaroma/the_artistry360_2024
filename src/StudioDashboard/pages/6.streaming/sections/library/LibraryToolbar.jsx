/* Library Toolbar */
import { Search } from "lucide-react";

import { PUBLISH_STATUS, TITLE_TYPES } from "@/utils/streaming";

const selectClass = "input min-h-11 w-auto py-2 text-sm";

export default function LibraryToolbar({ search, onSearch, type, onType, status, onStatus }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative flex-1">
        <span className="sr-only">Search titles</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
        <input value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search titles, cast or crew" className="input pl-11" />
      </label>
      <select aria-label="Filter by type" value={type} onChange={(e) => onType(e.target.value)} className={selectClass}>
        <option value="all">All types</option>
        {TITLE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
      </select>
      <select aria-label="Filter by status" value={status} onChange={(e) => onStatus(e.target.value)} className={selectClass}>
        <option value="all">All statuses</option>
        {Object.entries(PUBLISH_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
      </select>
    </div>
  );
}
