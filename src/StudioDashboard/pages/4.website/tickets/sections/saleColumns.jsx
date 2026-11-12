/* Ticket Sales Table Columns */
import { Ban, Mail } from "lucide-react";

import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";

export const SALE_STATUS = {
  valid: { label: "Valid", chip: "bg-success-muted text-success border-success/20" },
  used: { label: "Checked in", chip: "bg-info-muted text-info border-info/20" },
  void: { label: "Void", chip: "bg-white/5 text-text-muted border-white/10" },
};

// First column is the card heading on phones (see DataCards).
/**
 * `onVoid(sale)` and `onResend(sale)` are given only to people who may use
 * them. Void shows for tickets not yet used; Resend for any ticket with an email that isn't void.
 * `givenTo(sale)` adds a "Given to" column (the school or group whose access code was used); only passed for
 * tickets that have code-only options.
 */
export const makeSaleColumns = ({ onVoid, onResend, givenTo } = {}) => [
  { accessorKey: "code", header: "Ticket", cell: ({ getValue }) => <span className="font-mono text-sm font-bold tracking-wider text-text-primary">{getValue()}</span> },
  { accessorKey: "typeName", header: "Type", cell: ({ getValue }) => <span className="text-sm text-text-secondary">{getValue()}</span> },
  ...(givenTo ? [{ id: "givenTo", accessorFn: (s) => givenTo(s), header: "Given to", cell: ({ getValue }) => <span className="text-sm text-text-secondary">{getValue() || "—"}</span> }] : []),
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
  {
    accessorKey: "amountUGX",
    header: "Paid",
    cell: ({ row }) => (
      <span className="flex flex-col">
        <span className="whitespace-nowrap font-mono text-sm">{row.original.source === "complimentary" ? "Free" : formatUGX(row.original.amountUGX)}</span>
        {row.original.source === "complimentary" && <span className="text-xs text-text-muted" title={row.original.note}>Complimentary{row.original.note ? `: ${row.original.note}` : ""}</span>}
      </span>
    ),
  },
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
  ...(onVoid || onResend ? [{
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex justify-end">
        {onResend && row.original.email && row.original.status !== "void" && (
          <button type="button" onClick={() => onResend(row.original)} aria-label={`Email ticket ${row.original.code} again`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary" title="Email this order's tickets again">
            <Mail className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {onVoid && row.original.status === "valid" && (
          <button type="button" onClick={() => onVoid(row.original)} aria-label={`Void ticket ${row.original.code}`} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger" title="Void this ticket">
            <Ban className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    ),
  }] : []),
];
