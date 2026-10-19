/* Stream Transaction Columns */
import PaymentStatus from "@/StudioDashboard/components/payments/PaymentStatus";
import { AMOUNT_TONE, paidAt } from "@/StudioDashboard/components/payments/paymentFields";
import { formatUGX } from "@/utils/formatCurrency";
import { STREAM_KIND, isAppStore } from "./streamPaymentFields";

// Static columns: nothing here depends on page state.
export const streamColumns = [
  { accessorKey: "createdAt", header: "Date", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{paidAt(getValue())}</span> },
  { accessorKey: "reference", header: "Reference", cell: ({ getValue }) => <span className="font-mono text-xs text-text-primary">{getValue()}</span> },
  {
    accessorKey: "payerName",
    header: "Viewer",
    cell: ({ row }) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-text-primary">{row.original.payerName}</span>
        <span className="text-xs text-text-muted">{row.original.payerEmail}</span>
      </span>
    ),
  },
  {
    accessorKey: "itemName",
    header: "For",
    cell: ({ row }) => (
      <span className="flex flex-col">
        <span className="text-sm text-text-primary">{row.original.itemName}</span>
        <span className="text-xs text-text-muted">{STREAM_KIND[row.original.kind]}</span>
      </span>
    ),
  },
  {
    accessorKey: "method",
    header: "Paid with",
    cell: ({ getValue }) => (
      <span className="flex flex-col text-sm text-text-secondary">
        {getValue()}
        {/* Which channel took the money: the app stores or PesaPal on the web. */}
        <span className="text-xs text-text-muted">{isAppStore(getValue()) ? "In the app" : "PesaPal"}</span>
      </span>
    ),
  },
  { accessorKey: "amountUGX", header: "Amount", cell: ({ row, getValue }) => <span className={`whitespace-nowrap font-mono text-sm font-bold tabular-nums ${AMOUNT_TONE[row.original.status]}`}>{formatUGX(getValue())}</span> },
  { accessorKey: "status", header: "Status", cell: ({ getValue }) => <PaymentStatus status={getValue()} /> },
];
