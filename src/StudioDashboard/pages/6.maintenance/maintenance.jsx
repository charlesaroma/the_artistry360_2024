/* System Maintenance */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, HandCoins } from "lucide-react";

import DataTable from "@/components/dashboard/DataTable";
import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import Panel from "@/StudioDashboard/components/Panel";
import { useAuth } from "@/store/context/AuthContext";
import { maintenanceQueries } from "@/store/tanstackStore/queries/admin";
import { downloadCsv } from "@/utils/csv";
import { formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";
import MonthlyEarnings from "./sections/MonthlyEarnings";
import PayoutDialog from "./sections/PayoutDialog";
import RatesPanel from "./sections/RatesPanel";
import { earningColumns, kindLabel } from "./sections/earningColumns";

function Tile({ label, value, detail }) {
  return (
    <div className="rounded-2xl border border-border-default bg-surface-card/60 p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{label}</p>
      <p className="mt-3 text-2xl font-bold tabular-nums text-text-primary">{value}</p>
      {detail && <p className="mt-1 text-xs text-text-muted">{detail}</p>}
    </div>
  );
}

/**
 * Studio › System maintenance (Finance and Super Admin): the developers'
 * share of every payment, what's waiting for them, and what's been paid.
 * PesaPal can't send money out, so a payout is sent by hand and recorded
 * here with its reference.
 */
export default function SystemMaintenance() {
  const { admin } = useAuth();
  const allowed = ["super-admin", "finance"].includes(admin.role);
  const { data: summary, isLoading } = useQuery({ ...maintenanceQueries.summary(), enabled: allowed });
  const { data: earnings = [] } = useQuery({ ...maintenanceQueries.earnings(), enabled: allowed });
  const [paying, setPaying] = useState(false);
  if (!allowed) return <p className="mx-auto max-w-xl rounded-2xl border border-border-default bg-surface-card/60 p-6 text-sm text-text-secondary">System maintenance is for Finance and Super Admins.</p>;
  if (isLoading || !summary) return <PageLoader className="min-h-[60vh]" />;

  const { balanceUGX, shares, earned, rates } = summary;
  const exportCsv = () =>
    downloadCsv(
      `system-maintenance-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Paid", "For", "Reference", "Price (UGX)", "Maintenance (UGX)", "Maintenance %", "PesaPal (UGX)", "Total paid (UGX)", "Method", "Status"],
      earnings.map((e) => [e.paidAt, kindLabel(e), e.reference, e.amountUGX, e.maintenanceUGX, e.maintenancePercent, e.pesapalFeeUGX, e.totalUGX, e.method, e.status]),
    );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="mb-2 text-2xl font-bold text-text-primary md:text-3xl">System maintenance</h1>
          <p className="text-sm text-text-muted">{rates.maintenancePercent}% on top of every payment, for {rates.recipients.map((r) => r.name).join(" and ")}. Send payouts by MoMo or bank, then record them here.</p>
        </div>
        <Button onClick={() => setPaying(true)} disabled={balanceUGX < 1}>
          <HandCoins className="h-4 w-4" aria-hidden="true" /> Record payout
        </Button>
      </header>

      {summary.due && (
        <p role="status" className="rounded-2xl border border-warning/30 bg-warning/10 px-5 py-4 text-sm text-text-primary">
          <strong>Payout due.</strong> The balance has reached {formatUGX(rates.payoutThresholdUGX)}. Send it, then record it with its reference.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="Waiting to be paid" value={formatUGX(balanceUGX)} detail={balanceUGX < 0 ? "A refund came after the last payout; later payments make it up." : shares.map((s) => `${s.name} ${formatUGX(s.amountUGX)}`).join(" · ")} />
        <Tile label="This month" value={formatUGX(earned.thisMonthUGX)} detail={`Last month ${formatUGX(earned.lastMonthUGX)}`} />
        <Tile label="All time" value={formatUGX(earned.allTimeUGX)} detail="From completed payments; refunds taken out" />
        <Tile label="Paid out" value={formatUGX(summary.paidOutUGX)} detail={summary.payouts[0] ? `Last on ${formatDateTime(summary.payouts[0].paidAt)}` : "Nothing yet"} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MonthlyEarnings months={summary.months} />
        <Panel title="Payouts" className="h-full">
          {summary.payouts.length === 0 ? (
            <p className="text-sm text-text-muted">No payouts recorded yet.</p>
          ) : (
            <ul className="-my-2 divide-y divide-border-default">
              {summary.payouts.map((p) => (
                <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary">{formatUGX(p.amountUGX)} <span className="font-normal text-text-muted">by {p.method}</span></p>
                    <p className="text-xs text-text-muted">{p.shares.map((s) => `${s.name} ${formatUGX(s.amountUGX)}`).join(" · ")}</p>
                    <p className="text-xs text-text-muted">Ref <span className="font-mono">{p.reference}</span> · recorded by {p.recordedByName}{p.note ? ` · ${p.note}` : ""}</p>
                  </div>
                  <span className="shrink-0 text-xs text-text-muted">{formatDateTime(p.paidAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Payments with the charge">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-muted">Each completed payment and its split, to check against PesaPal's statement.</p>
          <Button variant="ghost" className="btn-sm" onClick={exportCsv} disabled={!earnings.length}><Download className="h-4 w-4" aria-hidden="true" /> Download CSV</Button>
        </div>
        <DataTable columns={earningColumns} data={earnings} noun="payments" pageSize={25} emptyText="No payments with the charge yet." search={{ placeholder: "Search reference or item", text: (r) => [r.reference, kindLabel(r)] }} />
      </Panel>

      <RatesPanel key={JSON.stringify(rates)} rates={rates} />

      {paying && <PayoutDialog summary={summary} onClose={() => setPaying(false)} />}
    </div>
  );
}
