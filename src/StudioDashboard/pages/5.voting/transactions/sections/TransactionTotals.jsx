/* Transaction Totals */
// Over the payments in view, so a filter (a campaign, a week) totals too.
import TotalTile from "@/components/dashboard/payments/TotalTile";
import { formatUGX } from "@/utils/formatCurrency";

export default function TransactionTotals({ rows }) {
  const of = (status) => rows.filter((r) => r.status === status);
  const sum = (list) => list.reduce((s, r) => s + r.amountUGX, 0);
  const completed = of("completed");
  const pending = of("pending");
  const failed = of("failed");
  const abandoned = of("abandoned");
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <TotalTile label="Received" value={formatUGX(sum(completed))} detail={`${completed.length} completed payments`} tone="text-success" />
      <TotalTile label="Votes bought" value={completed.reduce((s, r) => s + r.votes, 0).toLocaleString()} detail="from completed payments" />
      <TotalTile label="Pending" value={formatUGX(sum(pending))} detail={`${pending.length} waiting for PesaPal`} tone="text-warning" />
      <TotalTile label="Failed" value={failed.length} detail={`${formatUGX(sum(failed))} · ${abandoned.length} abandoned`} tone="text-danger" />
    </div>
  );
}
