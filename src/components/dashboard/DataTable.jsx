/* Data Table */
import { useMemo, useState } from "react";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown, Search, X } from "lucide-react";

import { usePaging } from "@/components/dashboard/usePaging";
import DataCards from "./DataCards";
import TablePager, { TableSummary } from "./TablePager";

/**
 * The dashboards' table (Studio and organiser): sortable columns (click or keyboard), an optional
 * search, the count and rows per page above (remembered), and previous /
 * next below.
 *
 *   search     { placeholder, text: (row) => [fields…] }: a search box over those fields
 *   resetKey   the page's own filters (a tab, a toolbar); a change goes back to page 1
 *   noun       what a row is, for "Showing 1–10 of 57 campaigns"
 *   emptyText  shown when there are no rows at all
 *
 * Rows are keyed by their `id`, so switching a tab never reuses another
 * row's element, and rows animate colour only (no border flashes).
 */
export default function DataTable({ columns, data, search, resetKey = "", noun = "rows", emptyText = "Nothing here yet.", pageSize = 10, enableSorting = true }) {
  const [q, setQ] = useState("");
  const [sorting, setSorting] = useState([]);
  const query = q.trim().toLowerCase();
  const textOf = search?.text;
  const shown = useMemo(
    () => (query && textOf ? data.filter((row) => textOf(row).some((v) => String(v ?? "").toLowerCase().includes(query))) : data),
    [data, query, textOf],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns new functions each render by design.
  const table = useReactTable({
    data: shown,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getRowId: (row, i) => String(row.id ?? i),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    enableSorting,
  });
  const all = table.getRowModel().rows;
  const paging = usePaging(all.length, { resetKey: `${resetKey}|${query}|${JSON.stringify(sorting)}`, pageSize });
  const rows = paging.slice(all);
  // The same message for the table and the narrow card list.
  const emptyContent = query ? (
    <span className="flex flex-col items-center gap-3">
      No {noun} match “{q.trim()}”.
      <button type="button" onClick={() => setQ("")} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-bold text-text-primary hover:border-brand">
        <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear search
      </button>
    </span>
  ) : (
    emptyText
  );

  return (
    <div className="flex flex-col gap-4">
      {search && (
        <label className="relative block sm:max-w-sm">
          <span className="sr-only">{search.placeholder}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={search.placeholder} className="input min-h-11 rounded-xl pl-10" />
        </label>
      )}
      <div className="@container relative w-full overflow-hidden rounded-2xl border border-white/5 bg-surface-elevated/40 shadow-2xl backdrop-blur-md">
        <TableSummary paging={paging} noun={noun} />
        {/* Narrow panel: cards. Wider: the table, which scrolls sideways if its columns need more room. */}
        <DataCards rows={rows} empty={emptyContent} />
        <div className="hidden overflow-x-auto @2xl:block">
          <table className="w-full border-collapse text-left font-sans">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} className="border-b border-white/5 bg-white/5">
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    const canSort = header.column.getCanSort() && !header.isPlaceholder && Boolean(header.column.columnDef.header);
                    const label = header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext());
                    const SortIcon = sorted === "asc" ? ChevronUp : sorted === "desc" ? ChevronDown : ChevronsUpDown;
                    return (
                      <th
                        key={header.id}
                        aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                        style={header.column.columnDef.meta?.width ? { width: header.column.columnDef.meta.width } : undefined}
                        className={`whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] ${header.column.columnDef.meta?.headerClass || "text-text-muted"}`}
                      >
                        {canSort ? (
                          <button type="button" onClick={header.column.getToggleSortingHandler()} className="group/sort -mx-1 inline-flex min-h-8 items-center gap-1.5 rounded px-1 uppercase tracking-[0.2em] transition-colors hover:text-brand">
                            {label}
                            <SortIcon className={`h-3.5 w-3.5 ${sorted ? "text-brand" : "opacity-0 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"}`} aria-hidden="true" />
                          </button>
                        ) : (
                          label
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="group border-t border-white/5 transition-colors first:border-t-0 hover:bg-brand/5">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className={`px-6 py-4 transition-colors ${cell.column.columnDef.meta?.cellClass || "text-sm text-text-secondary group-hover:text-text-primary"}`}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-16 text-center text-sm text-text-muted">
                    {emptyContent}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePager paging={paging} />
      </div>
    </div>
  );
}
