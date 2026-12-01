/* Voting › Transactions */
// Every payment for votes, VIP packages and registration fees, to watch money come in: what
// completed, what PesaPal is still confirming, and what failed. Deep links:
// ?status=pending|completed|failed|abandoned and ?campaign=<id>.
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { campaignQueries } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import PageLoader from "@/components/ui/PageLoader";
import DataTable from "@/components/dashboard/DataTable";
import { downloadCsv } from "@/utils/csv";
import TransactionTotals from "@/StudioDashboard/pages/5.voting/transactions/sections/TransactionTotals";
import TransactionsToolbar from "@/StudioDashboard/pages/5.voting/transactions/sections/TransactionsToolbar";
import { transactionColumns } from "@/StudioDashboard/pages/5.voting/transactions/sections/transactionColumns";
import { PAYMENT_STATUS, paidAt } from "@/components/dashboard/payments/paymentFields";
import { PAYMENT_KIND } from "@/StudioDashboard/pages/5.voting/transactions/sections/paymentFields";

export default function VotingTransactions() {
  const { data: orders = [], isLoading } = useQuery(campaignQueries.orders());
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState({ q: "", kind: "" });
  const filters = {
    ...local,
    status: params.get("status") in PAYMENT_STATUS ? params.get("status") : "all",
    campaign: params.get("campaign") ?? "",
  };

  // Status and campaign live in the URL so the sidebar badge and the Revenue
  // page can link straight to them.
  const onChange = (next) => {
    setLocal({ q: next.q, kind: next.kind });
    setParams((p) => {
      next.status === "all" ? p.delete("status") : p.set("status", next.status);
      next.campaign ? p.set("campaign", next.campaign) : p.delete("campaign");
      return p;
    }, { replace: true });
  };

  // Everything but the status, so the tab counts show what each tab would hold.
  const inScope = useMemo(() => {
    const q = local.q.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (!filters.campaign || o.campaignId === filters.campaign) &&
        (!local.kind || o.kind === local.kind) &&
        (!q || [o.reference, o.campaignTitle, o.contestantName].some((v) => v.toLowerCase().includes(q))),
    );
  }, [orders, filters.campaign, local.kind, local.q]);
  const rows = filters.status === "all" ? inScope : inScope.filter((o) => o.status === filters.status);
  const counts = { all: inScope.length, ...Object.fromEntries(Object.keys(PAYMENT_STATUS).map((s) => [s, inScope.filter((o) => o.status === s).length])) };
  const campaigns = useMemo(() => [...new Map(orders.map((o) => [o.campaignId, { id: o.campaignId, title: o.campaignTitle }])).values()], [orders]);

  const exportCsv = () =>
    downloadCsv(
      `voting-transactions-${new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" })}.csv`,
      ["Date (Kampala)", "Reference", "Campaign", "Contestant", "Type", "Votes", "Paid with", "Amount (UGX)", "Status", "Reason"],
      rows.map((o) => [paidAt(o.createdAt), o.reference, o.campaignTitle, o.contestantName, PAYMENT_KIND[o.kind], o.votes, o.method, o.amountUGX, PAYMENT_STATUS[o.status]?.label ?? o.status, o.reason ?? ""]),
    );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Voting transactions" description="Money from voting only: every payment for votes, VIP packages and registration fees through PesaPal. Streaming payments are under Streaming › Transactions. Votes are added only once a payment completes." />
      {isLoading ? (
        <PageLoader className="min-h-60" />
      ) : (
        <>
          <TransactionTotals rows={rows} />
          <TransactionsToolbar filters={filters} onChange={onChange} campaigns={campaigns} counts={counts} onExport={exportCsv} />
          {rows.length === 0 ? (
            <p className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-center text-sm text-text-muted">No payments match these filters.</p>
          ) : (
            <DataTable columns={transactionColumns} data={rows} resetKey={`${filters.status}|${filters.campaign}|${local.kind}|${local.q}`} noun="payments" pageSize={25} />
          )}
        </>
      )}
    </div>
  );
}
