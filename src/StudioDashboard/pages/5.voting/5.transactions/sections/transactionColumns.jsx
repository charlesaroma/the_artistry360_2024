/* Transaction Columns */
import { Link } from "react-router-dom";

import { formatUGX } from "@/utils/formatCurrency";
import PaymentStatus from "@/StudioDashboard/components/payments/PaymentStatus";
import { AMOUNT_TONE, paidAt } from "@/StudioDashboard/components/payments/paymentFields";
import { PAYMENT_KIND } from "./paymentFields";

export const transactionColumns = [
  { accessorKey: "createdAt", header: "Date", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{paidAt(getValue())}</span> },
  { accessorKey: "reference", header: "Reference", cell: ({ getValue }) => <span className="font-mono text-xs text-text-primary">{getValue()}</span> },
  {
    accessorKey: "campaignTitle",
    header: "Campaign",
    cell: ({ row }) => (
      <Link to={`/studio/voting/campaigns?open=${row.original.campaignId}`} className="flex flex-col hover:text-brand">
        <span className="text-sm font-semibold text-text-primary">{row.original.campaignTitle}</span>
        {row.original.contestantName && <span className="text-xs text-text-muted">for {row.original.contestantName}</span>}
      </Link>
    ),
  },
  { accessorKey: "kind", header: "Type", cell: ({ getValue }) => <span className={`text-sm ${getValue() === "vip" ? "text-amber-400" : "text-text-secondary"}`}>{PAYMENT_KIND[getValue()]}</span> },
  { accessorKey: "votes", header: "Votes", meta: { cellClass: "text-sm tabular-nums text-text-secondary" } },
  { accessorKey: "method", header: "Paid with", meta: { cellClass: "text-sm text-text-secondary" } },
  {
    accessorKey: "amountUGX",
    header: "Amount",
    cell: ({ row, getValue }) => (
      <span className={`whitespace-nowrap font-mono text-sm font-bold tabular-nums ${AMOUNT_TONE[row.original.status]}`}>{formatUGX(getValue())}</span>
    ),
  },
  { accessorKey: "status", header: "Status", cell: ({ getValue }) => <PaymentStatus status={getValue()} /> },
];
