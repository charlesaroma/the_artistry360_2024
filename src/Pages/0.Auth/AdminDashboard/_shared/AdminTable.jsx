import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import { Icon } from "@iconify/react";

/**
 * Reusable Admin Table powered by TanStack Table.
 *
 * @param {Object} props
 * @param {Array} props.columns - TanStack column definitions
 * @param {Array} props.data - Row data array
 * @param {string} [props.globalFilter] - External global filter value
 * @param {Function} [props.onGlobalFilterChange] - Callback when the global filter changes
 * @param {boolean} [props.enablePagination=true] - Show pagination controls
 * @param {number} [props.pageSize=10] - Rows per page
 * @param {boolean} [props.enableSorting=true] - Allow column sorting
 */
const AdminTable = ({
  columns,
  data,
  globalFilter = "",
  onGlobalFilterChange,
  enablePagination = true,
  pageSize = 10,
  enableSorting = true,
}) => {
  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
    },
    onGlobalFilterChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination
      ? getPaginationRowModel()
      : undefined,
    initialState: {
      pagination: {
        pageSize,
      },
    },
  });

  return (
    <div className="w-full bg-surface-card border border-border-subtle rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-surface-primary/50 border-b border-border-subtle"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`px-6 py-4 text-xs font-bold uppercase tracking-widest ${
                      header.column.columnDef.meta?.headerClass ||
                      "text-text-muted"
                    } ${header.column.getCanSort() ? "cursor-pointer select-none" : ""}`}
                    onClick={header.column.getToggleSortingHandler()}
                    style={
                      header.column.columnDef.meta?.width
                        ? { width: header.column.columnDef.meta.width }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-1">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                      {header.column.getIsSorted() === "asc" && (
                        <Icon icon="mdi:arrow-up" className="w-3 h-3" />
                      )}
                      {header.column.getIsSorted() === "desc" && (
                        <Icon icon="mdi:arrow-down" className="w-3 h-3" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-surface-primary/10 transition-colors group"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`px-6 py-4 ${cell.column.columnDef.meta?.cellClass || "text-sm text-text-secondary"}`}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center text-text-muted text-sm"
                >
                  No results found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {enablePagination && (
        <div className="bg-surface-primary/50 border-t border-border-subtle px-6 py-4 flex items-center justify-between">
          <span className="text-sm text-text-muted">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()} · {table.getFilteredRowModel().rows.length}{" "}
            total rows
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${table.getCanPreviousPage() ? "border-border-subtle text-text-primary hover:bg-surface-elevated" : "border-border-subtle text-text-disabled cursor-not-allowed"}`}
            >
              <Icon icon="mdi:chevron-left" className="w-5 h-5" />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${table.getCanNextPage() ? "border-border-subtle text-text-primary hover:bg-surface-elevated" : "border-border-subtle text-text-disabled cursor-not-allowed"}`}
            >
              <Icon icon="mdi:chevron-right" className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTable;
