/* Streaming › Transactions */
// Money from streaming only: new subscriptions, renewals and pay-per-view,
// on the web (PesaPal) and in the app (Apple / Google). Voting money is under
// Voting › Transactions. Deep link: ?status=pending|completed|failed.
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { planQueries } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import DataTable from "@/components/dashboard/DataTable";
import { PAYMENT_STATUS, paidAt } from "@/components/dashboard/payments/paymentFields";
import { downloadCsv } from "@/utils/csv";
import StreamToolbar from "./sections/StreamToolbar";
import StreamTotals from "./sections/StreamTotals";
import { streamColumns } from "./sections/streamColumns";
import { STREAM_KIND, isAppStore } from "./sections/streamPaymentFields";

export default function StreamingTransactions() {
  const { data: payments = [], isLoading } = useQuery(planQueries.payments());
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState({ q: "", kind: "", channel: "" });
  // Status lives in the URL (deep links from elsewhere); the other filters are local. An unknown status means All.
  const filters = { ...local, status: params.get("status") in PAYMENT_STATUS ? params.get("status") : "all" };

  const onChange = ({ status, ...rest }) => {
    setLocal(rest);
    setParams((p) => {
      status === "all" ? p.delete("status") : p.set("status", status);
      return p;
    }, { replace: true });
  };

  // Everything but the status, so the tab counts show what each tab would hold.
  const inScope = useMemo(() => {
    const q = local.q.trim().toLowerCase();
    return payments.filter(
      (p) =>
        (!local.kind || p.kind === local.kind) &&
        (!local.channel || (local.channel === "app") === isAppStore(p.method)) &&
        (!q || [p.reference, p.payerName, p.payerEmail, p.itemName].some((v) => v.toLowerCase().includes(q))),
    );
  }, [payments, local.kind, local.channel, local.q]);
  // The table shows the chosen status; counts cover all of them.
  const rows = filters.status === "all" ? inScope : inScope.filter((p) => p.status === filters.status);
  const counts = { all: inScope.length, ...Object.fromEntries(Object.keys(PAYMENT_STATUS).map((s) => [s, inScope.filter((p) => p.status === s).length])) };

  const exportCsv = () =>
    downloadCsv(
      // Today's date in Kampala, as YYYY-MM-DD, names the file.
      `streaming-transactions-${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" })}.csv`,
      ["Date (Kampala)", "Reference", "Viewer", "Email", "Type", "For", "Paid with", "Amount (UGX)", "Status", "Reason"],
      rows.map((p) => [paidAt(p.createdAt), p.reference, p.payerName, p.payerEmail, STREAM_KIND[p.kind], p.itemName, p.method, p.amountUGX, PAYMENT_STATUS[p.status]?.label ?? p.status, p.reason ?? ""]),
    );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Streaming transactions" description="Money from streaming only: subscriptions, renewals and pay-per-view, on the web and in the app. Voting payments are under Voting › Transactions." />
      {isLoading ? (
        <PageLoader className="min-h-60" />
      ) : (
        <>
          {/* Totals follow the filters, so they always match the table. */}
          <StreamTotals rows={rows} />
          <StreamToolbar filters={filters} onChange={onChange} counts={counts} onExport={exportCsv} />
          {rows.length === 0 ? (
            <p className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-text-muted">No payments match these filters.</p>
          ) : (
            <DataTable columns={streamColumns} data={rows} resetKey={`${filters.status}|${local.kind}|${local.channel}|${local.q}`} noun="payments" pageSize={25} />
          )}
        </>
      )}
    </div>
  );
}
