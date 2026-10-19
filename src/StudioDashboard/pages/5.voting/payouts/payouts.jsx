/* Voting › Payouts */
// Organisers' requests to be paid their share of an ended campaign. Pay by
// mobile money or bank, then mark it paid with the reference: the organiser
// sees it in their dashboard.
import { useMemo, useState } from "react";

import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TotalTile from "@/components/dashboard/payments/TotalTile";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import PageLoader from "@/components/ui/PageLoader";
import { useOrganizerAdmin, usePayoutRequests } from "@/store/tanstackStore/queries/admin";
import { formatUGX } from "@/utils/formatCurrency";

const when = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

function MarkPaid({ payout, onClose }) {
  const { markPaid, busy } = useOrganizerAdmin();
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await markPaid(payout.id, reference);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <Modal isOpen onClose={onClose} title={`Mark ${formatUGX(payout.amountUGX)} paid`} size="sm" dismissable={!busy}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-sm text-text-secondary">To <strong className="text-text-primary">{payout.accountName}</strong>, {payout.method} {payout.accountNumber}, for {payout.campaignTitle}.</p>
        <Field label="Payment reference" autoFocus input={{ value: reference, onChange: (e) => setReference(e.target.value) }} placeholder="e.g. MP261020.1402.A11" hint="From the mobile money or bank confirmation. The organiser sees it." />
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
        <Button type="submit" loading={busy} disabled={!reference.trim()} className="w-full">Mark paid</Button>
      </form>
    </Modal>
  );
}

export default function VotingPayouts() {
  const { data: rows = [], isLoading } = usePayoutRequests();
  const [paying, setPaying] = useState(null);
  const open = rows.filter((p) => p.status === "requested");

  const columns = useMemo(
    () => [
      { accessorKey: "requestedAt", header: "Requested", cell: ({ getValue }) => <span className="whitespace-nowrap text-sm text-text-secondary">{when(getValue())}</span> },
      { accessorKey: "orgName", header: "Organiser", cell: ({ row: { original: p } }) => <span className="flex flex-col"><span className="text-sm font-semibold text-text-primary">{p.orgName}</span><span className="text-xs text-text-muted">{p.campaignTitle}</span></span> },
      { accessorKey: "amountUGX", header: "Amount", cell: ({ getValue }) => <span className="whitespace-nowrap font-mono text-sm font-bold tabular-nums text-text-primary">{formatUGX(getValue())}</span> },
      { accessorKey: "method", header: "Pay to", cell: ({ row: { original: p } }) => <span className="flex flex-col text-sm"><span className="text-text-primary">{p.method} · {p.accountNumber}</span><span className="text-xs text-text-muted">{p.accountName}</span></span> },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row: { original: p } }) =>
          p.status === "paid" ? (
            <span className="flex flex-col text-sm"><span className="font-semibold text-success">Paid {when(p.paidAt)}</span><span className="font-mono text-xs text-text-muted">{p.reference}</span></span>
          ) : (
            <Button onClick={() => setPaying(p)} className="btn-sm">Mark paid</Button>
          ),
      },
    ],
    [],
  );

  if (isLoading) return <PageLoader className="min-h-60" />;
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Payouts" description="Organisers ask for their share once voting ends. Pay them, then mark it paid with the reference." />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <TotalTile label="To pay" value={formatUGX(open.reduce((s, p) => s + p.amountUGX, 0))} tone="text-warning" detail={`${open.length} waiting`} />
        <TotalTile label="Paid out" value={formatUGX(rows.filter((p) => p.status === "paid").reduce((s, p) => s + p.amountUGX, 0))} tone="text-success" />
      </div>
      <DataTable columns={columns} data={rows} noun="payout requests" emptyText="No payout requests yet." search={{ placeholder: "Search organiser or campaign", text: (p) => [p.orgName, p.campaignTitle, p.reference ?? ""] }} />
      {paying && <MarkPaid payout={paying} onClose={() => setPaying(null)} />}
    </div>
  );
}
