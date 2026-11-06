/* Data Cards */
// DataTable on a narrow panel: each row becomes a card made from the same
// cells (first column as the heading, the rest as label and value, the
// actions last). Which one shows depends on the panel's own width, so it also
// adapts when the Studio sidebar is open.
import { flexRender } from "@tanstack/react-table";

export default function DataCards({ rows, empty }) {
  if (rows.length === 0) return <div className="px-4 py-12 text-center text-sm text-text-muted @2xl:hidden">{empty}</div>;
  return (
    <ul className="divide-y divide-white/5 @2xl:hidden">
      {rows.map((row) => {
        const [first, ...rest] = row.getVisibleCells();
        const actions = rest.find((c) => c.column.id === "actions");
        const fields = rest.filter((c) => c !== actions);
        const show = (cell) => flexRender(cell.column.columnDef.cell, cell.getContext());
        return (
          <li key={row.id} className="flex flex-col gap-3 p-4">
            {first && <div className="min-w-0">{show(first)}</div>}
            {fields.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                {fields.map((cell) => {
                  const header = cell.column.columnDef.header;
                  return (
                    <div key={cell.id} className="min-w-0">
                      {typeof header === "string" && header && <dt className="mb-1 text-[0.65rem] font-bold uppercase tracking-widest text-text-muted">{header}</dt>}
                      <dd className="min-w-0 text-sm text-text-secondary">{show(cell)}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
            {actions && <div className="flex justify-end">{show(actions)}</div>}
          </li>
        );
      })}
    </ul>
  );
}
