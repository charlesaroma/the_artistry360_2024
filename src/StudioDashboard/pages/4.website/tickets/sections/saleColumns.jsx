/* Ticket Sales Table Columns */
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";

export const SALE_STATUS = {
  valid: { label: "Valid", chip: "bg-success-muted text-success border-success/20" },
  used: { label: "Checked in", chip: "bg-info-muted text-info border-info/20" },
  void: { label: "Void", chip: "bg-white/5 text-text-muted border-white/10" },
};

// First column is the card heading on phones (see DataCards).
export const saleColumns = [
  { accessorKey: "code", header: "Ticket", cell: ({ getValue }) => <span className="font-mono text-sm font-bold tracking-wider text-text-primary">{getValue()}</span> },
  { accessorKey: "typeName", header: "Type", cell: ({ getValue }) => <span className="text-sm text-text-secondary">{getValue()}</span> },
  {
    id: "buyer",
    accessorFn: (s) => s.buyerName,
    header: "Buyer",
    cell: ({ row }) => (
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold text-text-primary">{row.original.buyerName}</span>
        <span className="break-all text-xs text-text-muted">{row.original.email}</span>
        <span className="text-xs text-text-muted">{row.original.phone}</span>
      </span>
    ),
  },
  { accessorKey: "amountUGX", header: "Paid", cell: ({ getValue }) => <span className="whitespace-nowrap font-mono text-sm">{formatUGX(getValue())}</span> },
  { accessorKey: "paidAt", header: "Bought", cell: ({ getValue }) => <span className="text-sm text-text-secondary">{formatDateTime(getValue())}</span> },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const s = SALE_STATUS[row.original.status] ?? SALE_STATUS.valid;
      return (
        <span className="flex flex-col gap-1">
          <span className={`w-fit rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest ${s.chip}`}>{s.label}</span>
          {row.original.usedAt && <span className="text-xs text-text-muted">{formatDateTime(row.original.usedAt)}</span>}
        </span>
      );
    },
  },
];
