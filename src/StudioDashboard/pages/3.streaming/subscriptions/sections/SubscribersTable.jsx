/* Subscribers Table */
import { useMemo } from "react";

import StatusChip from "@/StudioDashboard/pages/3.streaming/shared/StatusChip";
import StudioTable from "@/StudioDashboard/components/StudioTable";

// Subscription states, with the chip colours StatusChip uses.
const STATUS = {
  active: { label: "Active", chip: "bg-success-muted text-success border-success/20" },
  past_due: { label: "Past due", chip: "bg-warning-muted text-warning border-warning/20" },
  cancelled: { label: "Cancelled", chip: "bg-white/5 text-text-muted border-white/10" },
};

export default function SubscribersTable({ subscribers, planName }) {
  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Subscriber",
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-semibold text-text-primary">{row.original.name}</p>
            <p className="text-xs text-text-muted">{row.original.email}</p>
          </div>
        ),
      },
      { accessorKey: "planId", header: "Plan", cell: ({ getValue }) => <span className="text-sm text-text-secondary">{planName(getValue())}</span> },
      { accessorKey: "status", header: "Status", cell: ({ getValue }) => <StatusChip map={STATUS} value={getValue()} /> },
      { accessorKey: "method", header: "Paid with", meta: { cellClass: "text-sm text-text-secondary" } },
      { accessorKey: "renewsAt", header: "Renews", meta: { cellClass: "text-sm tabular-nums text-text-muted" } },
    ],
    [planName],
  );
  // Search also matches the plan's name, not just its id.
  return <StudioTable columns={columns} data={subscribers} noun="subscribers" search={{ placeholder: "Search name or email", text: (s) => [s.name, s.email, planName(s.planId)] }} emptyText="No subscribers yet." />;
}
