/* Stream Transaction Totals */
// Over the payments in view, so a filter (a plan, a search) totals too.
import TotalTile from "@/StudioDashboard/components/payments/TotalTile";
import { formatUGX } from "@/utils/formatCurrency";

export default function StreamTotals({ rows }) {
  const sum = (list) => list.reduce((s, r) => s + r.amountUGX, 0);
  const completed = rows.filter((r) => r.status === "completed");
  const subs = completed.filter((r) => r.kind !== "ppv");
  const ppv = completed.filter((r) => r.kind === "ppv");
  const pending = rows.filter((r) => r.status === "pending");
  const failed = rows.filter((r) => r.status === "failed");
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <TotalTile label="Received" value={formatUGX(sum(completed))} detail={`${completed.length} completed payments`} tone="text-success" />
      <TotalTile label="Subscriptions" value={formatUGX(sum(subs))} detail={`${subs.length} new and renewals`} />
      <TotalTile label="Pay-per-view" value={formatUGX(sum(ppv))} detail={`${ppv.length} ${ppv.length === 1 ? "title" : "titles"} bought`} />
      <TotalTile label="Pending" value={formatUGX(sum(pending))} detail={`${pending.length} waiting · ${failed.length} failed`} tone="text-warning" />
    </div>
  );
}
