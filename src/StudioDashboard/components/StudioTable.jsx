import Icon from "@/components/ui/Icon";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Search } from "lucide-react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";

const StudioTable = ({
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
    <div className="w-full bg-surface-elevated/40 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative">
      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-sans">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="bg-white/5 border-b border-white/5"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] ${
                      header.column.columnDef.meta?.headerClass ||
                      "text-text-muted"
                    } ${header.column.getCanSort() ? "cursor-pointer select-none hover:text-brand" : ""} transition-colors`}
                    onClick={header.column.getToggleSortingHandler()}
                    style={
                      header.column.columnDef.meta?.width
                        ? { width: header.column.columnDef.meta.width }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                      {header.column.getIsSorted() === "asc" && (
                        <Icon
                          icon={ChevronUp}
                          className="w-4 h-4 text-brand"
                        />
                      )}
                      {header.column.getIsSorted() === "desc" && (
                        <Icon
                          icon={ChevronDown}
                          className="w-4 h-4 text-brand"
                        />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-white/5">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-brand/5 transition-all duration-300 group"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`px-6 py-4 ${cell.column.columnDef.meta?.cellClass || "text-sm text-text-secondary group-hover:text-text-primary"} transition-colors`}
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
                  className="px-6 py-20 text-center text-text-muted text-sm font-medium italic"
                >
                  <div className="flex flex-col items-center gap-3 opacity-50">
                    <Icon
                      icon={Search}
                      className="w-12 h-12"
                    />
                    <span>No data entries found...</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {enablePagination && (
        <div className="bg-black/20 border-t border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </span>
            <div className="w-px h-3 bg-white/10"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand">
              {table.getFilteredRowModel().rows.length} Records
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className={`p-2 rounded-xl border transition-all duration-300 cursor-pointer ${
                table.getCanPreviousPage()
                  ? "border-white/10 text-text-primary hover:bg-brand hover:text-surface-primary hover:border-brand shadow-lg"
                  : "border-white/5 text-text-disabled cursor-not-allowed opacity-30"
              }`}
            >
              <Icon
                icon={ChevronLeft}
                className="w-5 h-5 transition-transform group-hover:-translate-x-0.5"
              />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className={`p-2 rounded-xl border transition-all duration-300 cursor-pointer ${
                table.getCanNextPage()
                  ? "border-white/10 text-text-primary hover:bg-brand hover:text-surface-primary hover:border-brand shadow-lg"
                  : "border-white/5 text-text-disabled cursor-not-allowed opacity-30"
              }`}
            >
              <Icon
                icon={ChevronRight}
                className="w-5 h-5 transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudioTable;
