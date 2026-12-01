/* Voting › Revenue */
// Revenue per campaign, from the payments ledger (paid votes and VIP
// packages), with the total across all campaigns on top. PesaPal fees and
// organiser payouts arrive with the payments module on the API.
import { useMemo } from "react";
import { Link } from "react-router-dom";

import { campaignsResource, useCollection, votingRegistration } from "@/store/tanstackStore/queries/admin";
import PageHeader from "@/components/dashboard/PageHeader";
import DataTable from "@/components/dashboard/DataTable";
import { formatUGX } from "@/utils/formatCurrency";
import CampaignStatus from "@/StudioDashboard/pages/5.voting/shared/CampaignStatus";

// A shared table cell for UGX amounts.
const money = ({ getValue }) => <span className="font-mono text-sm tabular-nums text-text-secondary">{formatUGX(getValue())}</span>;

function Total({ label, value, tone = "text-text-primary" }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-card p-5">
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">{label}</p>
      <p className={`font-mono text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

export default function VotingRevenue() {
  const { items, isLoading } = useCollection(campaignsResource);
  // Highest earning first; totals cover every campaign, whatever the search.
  const rows = useMemo(() => [...items].sort((a, b) => b.revenueUGX - a.revenueUGX), [items]);
  const sum = (key) => items.reduce((s, c) => s + (c[key] ?? 0), 0);

  const columns = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Campaign",
        cell: ({ row }) => (
          <Link to={`/studio/voting/campaigns?open=${row.original.id}`} className="flex flex-col hover:text-brand">
            <span className="text-sm font-bold text-text-primary">{row.original.title}</span>
            <span className="text-xs text-text-muted">{row.original.organizer}</span>
          </Link>
        ),
      },
      { id: "status", header: "Status", accessorFn: (c) => c.status, cell: ({ row }) => <CampaignStatus campaign={row.original} /> },
      { accessorKey: "revenueFromVotesUGX", header: "Paid votes", cell: money },
      { accessorKey: "revenueFromVipUGX", header: "VIP", cell: money },
      // Registration fees (docs/21), once the server has them.
      ...(votingRegistration ? [{ id: "registration", header: "Registration", accessorFn: (c) => c.revenueFromRegistrationUGX ?? 0, cell: money }] : []),
      { accessorKey: "importedRevenueUGX", header: "Carried over", cell: money },
      {
        // The payment count links to those payments in Transactions.
        accessorKey: "orders",
        header: "Payments",
        cell: ({ row, getValue }) => (
          <Link to={`/studio/voting/transactions?campaign=${row.original.id}`} className="text-sm tabular-nums text-text-secondary underline-offset-2 hover:text-brand hover:underline">
            {getValue()}
          </Link>
        ),
      },
      {
        accessorKey: "revenueUGX",
        header: "Total",
        meta: { headerClass: "text-success" },
        cell: ({ getValue }) => <span className="font-mono text-sm font-bold tabular-nums text-success">{formatUGX(getValue())}</span>,
      },
    ],
    [],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Revenue" description={`What each campaign has earned from completed payments for votes and VIP packages${votingRegistration ? ", and registration fees" : ""}. Each payment is in Transactions. PesaPal fees and organiser payouts arrive with the payments module.`} />
      {/* Totals */}
      <div className={`mb-8 grid grid-cols-2 gap-4 ${votingRegistration ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        <Total label="Total revenue" value={formatUGX(sum("revenueUGX"))} tone="text-success" />
        <Total label="Paid votes" value={formatUGX(sum("revenueFromVotesUGX"))} />
        <Total label="VIP packages" value={formatUGX(sum("revenueFromVipUGX"))} tone="text-amber-400" />
        {votingRegistration && <Total label="Registration fees" value={formatUGX(sum("revenueFromRegistrationUGX"))} />}
        <Total label="Carried over" value={formatUGX(sum("importedRevenueUGX"))} />
      </div>
      {isLoading ? null : <DataTable columns={columns} data={rows} noun="campaigns" search={{ placeholder: "Search campaigns or organisers", text: (c) => [c.title, c.organizer] }} emptyText="No campaigns yet." />}
    </div>
  );
}
