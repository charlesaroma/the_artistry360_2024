/* Transaction Totals */
// Over the payments in view, so a filter (a campaign, a week) totals too.
import { formatUGX } from "@/utils/formatCurrency";

function Tile({ label, value, detail, tone = "text-text-primary" }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface-card p-5">
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-text-muted">{label}</p>
      <p className={`font-mono text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
      {detail && <p className="mt-1 text-xs text-text-muted">{detail}</p>}
    </div>
  );
}

export default function TransactionTotals({ rows }) {
  const of = (status) => rows.filter((r) => r.status === status);
  const sum = (list) => list.reduce((s, r) => s + r.amountUGX, 0);
  const completed = of("completed");
  const pending = of("pending");
  const failed = of("failed");
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Tile label="Received" value={formatUGX(sum(completed))} detail={`${completed.length} completed payments`} tone="text-success" />
      <Tile label="Votes bought" value={completed.reduce((s, r) => s + r.votes, 0).toLocaleString()} detail="from completed payments" />
      <Tile label="Pending" value={formatUGX(sum(pending))} detail={`${pending.length} waiting for PesaPal`} tone="text-warning" />
      <Tile label="Failed" value={failed.length} detail={formatUGX(sum(failed))} tone="text-danger" />
    </div>
  );
}
