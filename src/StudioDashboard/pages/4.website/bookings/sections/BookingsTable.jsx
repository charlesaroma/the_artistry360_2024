/* Bookings Table */
import { useEffect, useRef } from "react";

import TablePager, { TableSummary } from "@/StudioDashboard/components/TablePager";
import { usePaging } from "@/StudioDashboard/lib/usePaging";
import { cn } from "@/utils/cn";
import StatusChip from "./StatusChip";
import { formatReceived } from "./bookingStatus";

/**
 * Requests with a checkbox per row and a select-all in the header (which
 * shows "some selected" as indeterminate). A row click opens the details.
 */
export default function BookingsTable({ rows, resetKey, selected, onToggle, onToggleAll, onOpen }) {
  const paging = usePaging(rows.length, { resetKey });
  const allRef = useRef(null);
  const picked = rows.filter((r) => selected.has(r.id)).length;
  // indeterminate has no HTML attribute, so set it on the element.
  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = picked > 0 && picked < rows.length;
  }, [picked, rows.length]);

  if (!rows.length) {
    return <p className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-text-muted">No booking requests match.</p>;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border-default bg-surface-card/60">
      <TableSummary paging={paging} noun="requests" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-180 text-left">
          <thead>
            <tr className="border-b border-border-default text-xs font-bold uppercase tracking-widest text-text-muted">
              <th className="w-12 px-4 py-3">
                <input ref={allRef} type="checkbox" checked={rows.length > 0 && picked === rows.length} onChange={onToggleAll} aria-label={`Select all ${rows.length} matching requests`} className="h-4 w-4 accent-(--color-brand)" />
              </th>
              <th className="px-3 py-3">Guest</th>
              <th className="px-3 py-3">Talent</th>
              <th className="px-3 py-3">Project</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3 text-right">Received</th>
            </tr>
          </thead>
          <tbody>
            {paging.slice(rows).map((b) => (
              <tr
                key={b.id}
                onClick={() => onOpen(b)}
                className={cn("cursor-pointer border-t border-border-default transition-colors hover:bg-white/3", selected.has(b.id) && "bg-brand/5")}
              >
                {/* Clicks on the checkbox cell select, not open. */}
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(b.id)} onChange={() => onToggle(b.id)} aria-label={`Select request from ${b.name}`} className="h-4 w-4 accent-(--color-brand)" />
                </td>
                <td className="px-3 py-3">
                  <p className="text-sm font-semibold text-text-primary">{b.name}</p>
                  {/* Whichever contact the guest gave. */}
                  <p className="text-xs text-text-muted">{b.email || b.phone}</p>
                </td>
                <td className="px-3 py-3 font-mono text-xs text-text-secondary">{b.talentIds.join(", ")}</td>
                <td className="px-3 py-3">
                  <p className="text-sm text-text-primary">{b.projectType}</p>
                  {b.organisation && <p className="text-xs text-text-muted">{b.organisation}</p>}
                </td>
                <td className="px-3 py-3"><StatusChip status={b.status} /></td>
                <td className="px-4 py-3 text-right text-xs text-text-muted">
                  <span className="block font-mono font-bold text-text-secondary">{b.reference}</span>
                  {formatReceived(b.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pager */}
      <TablePager paging={paging} />
    </div>
  );
}
