/* Transaction Columns */
import { Link } from "react-router-dom";

import { formatUGX } from "@/utils/formatCurrency";
import CheckPaymentButton from "@/components/dashboard/payments/CheckPaymentButton";
import PaymentStatus from "@/components/dashboard/payments/PaymentStatus";
import { AMOUNT_TONE, paidAt } from "@/components/dashboard/payments/paymentFields";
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
  { accessorKey: "kind", header: "Type", cell: ({ getValue }) => <span className={`text-sm ${getValue() === "vip" ? "text-amber-400" : getValue() === "registration" ? "text-brand" : "text-text-secondary"}`}>{PAYMENT_KIND[getValue()]}</span> },
  { accessorKey: "votes", header: "Votes", meta: { cellClass: "text-sm tabular-nums text-text-secondary" } },
  { accessorKey: "method", header: "Paid with", meta: { cellClass: "text-sm text-text-secondary" } },
  {
    accessorKey: "amountUGX",
    header: "Amount",
    cell: ({ row, getValue }) => (
      <span className="flex flex-col">
        <span className={`whitespace-nowrap font-mono text-sm font-bold tabular-nums ${AMOUNT_TONE[row.original.status]}`}>{formatUGX(getValue())}</span>
        {/* The price is the client's; the charges went on top, to PesaPal and system maintenance. */}
        {row.original.chargesUGX > 0 && (
          <span className="whitespace-nowrap text-xs tabular-nums text-text-muted">+ {formatUGX(row.original.chargesUGX)} charges · {formatUGX(row.original.totalUGX)} paid</span>
        )}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    // Not paid yet, failed or abandoned: Check asks PesaPal now, and adds the votes if it went through. The reason shows under it.
    cell: ({ row, getValue }) => (
      <span className="flex flex-col gap-1">
        <span className="flex items-center gap-2">
          <PaymentStatus status={getValue()} />
          {["pending", "failed", "abandoned"].includes(getValue()) && <CheckPaymentButton reference={row.original.reference} />}
        </span>
        {row.original.reason && <span className="max-w-64 text-xs leading-snug text-text-muted">{row.original.reason}</span>}
      </span>
    ),
  },
];
