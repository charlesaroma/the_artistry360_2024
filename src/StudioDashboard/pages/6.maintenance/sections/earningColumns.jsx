/* Maintenance Earning Columns */
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";

const KIND = { votes: "Votes", vip: "VIP pass", subscription: "Plan", renewal: "Plan renewal", ppv: "Rental" };
export const kindLabel = (row) => `${KIND[row.kind] ?? row.kind}${row.itemName ? `: ${row.itemName}` : ""}`;
const money = (cls = "") => ({ getValue }) => <span className={`whitespace-nowrap font-mono text-sm tabular-nums ${cls}`}>{formatUGX(getValue())}</span>;

export const earningColumns = [
  { accessorKey: "paidAt", header: "Paid", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{formatDateTime(getValue())}</span> },
  { id: "what", header: "For", accessorFn: kindLabel, meta: { cellClass: "text-sm text-text-primary" } },
  { accessorKey: "reference", header: "Reference", meta: { cellClass: "font-mono text-xs text-text-muted" } },
  { accessorKey: "amountUGX", header: "Price", cell: money("text-text-secondary") },
  { accessorKey: "maintenanceUGX", header: "Maintenance", cell: money("font-bold text-text-primary") },
  { accessorKey: "pesapalFeeUGX", header: "PesaPal", cell: money("text-text-secondary") },
  { accessorKey: "totalUGX", header: "Paid", cell: money("text-text-secondary") },
  {
    accessorKey: "status",
    header: "Status",
    // A refund takes its maintenance back out of the balance.
    cell: ({ getValue }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getValue() === "paid" ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>{getValue() === "paid" ? "Paid" : "Refunded"}</span>,
  },
];
