/* Organiser Payment Columns */
import PaymentStatus from "@/components/dashboard/payments/PaymentStatus";
import { AMOUNT_TONE, paidAt } from "@/components/dashboard/payments/paymentFields";
import { formatUGX } from "@/utils/formatCurrency";

export const KIND = { votes: "Votes", vip: "VIP package" };

/** No voter details: the platform keeps none, and organisers see none. */
export const paymentColumns = [
  { accessorKey: "createdAt", header: "Date", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{paidAt(getValue())}</span> },
  { accessorKey: "reference", header: "Reference", cell: ({ getValue }) => <span className="font-mono text-xs text-text-primary">{getValue()}</span> },
  {
    accessorKey: "contestantName",
    header: "For",
    cell: ({ row }) => (
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-text-primary">{row.original.contestantName || "Campaign"}</span>
        <span className="text-xs text-text-muted">{row.original.campaignTitle}</span>
      </span>
    ),
  },
  { accessorKey: "kind", header: "Type", cell: ({ getValue }) => <span className={`text-sm ${getValue() === "vip" ? "text-amber-400" : "text-text-secondary"}`}>{KIND[getValue()]}</span> },
  { accessorKey: "votes", header: "Votes", meta: { cellClass: "text-sm tabular-nums text-text-secondary" } },
  { accessorKey: "method", header: "Paid with", meta: { cellClass: "text-sm text-text-secondary" } },
  { accessorKey: "amountUGX", header: "Amount", cell: ({ row, getValue }) => <span className={`whitespace-nowrap font-mono text-sm font-bold tabular-nums ${AMOUNT_TONE[row.original.status]}`}>{formatUGX(getValue())}</span> },
  { accessorKey: "status", header: "Status", cell: ({ getValue }) => <PaymentStatus status={getValue()} /> },
];
