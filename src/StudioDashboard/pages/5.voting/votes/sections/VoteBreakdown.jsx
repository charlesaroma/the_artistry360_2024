/* Vote Breakdown */
// A campaign's votes by where they came from, and the check that every
// contestant's total is exactly what its vote records add up to.
import { CircleAlert, CircleCheck } from "lucide-react";

import { BREAKDOWN } from "../../shared/voteFields";

export function RecordsCheck({ summary }) {
  const { matches, mismatched } = summary.check;
  return matches ? (
    <p className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
      <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Records match: every contestant's total is exactly what their vote records add up to.</span>
    </p>
  ) : (
    <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {mismatched} contestant{mismatched === 1 ? "'s total doesn't" : "s' totals don't"} match their vote records. See the difference column below, and tell the developer before the result is announced.
      </span>
    </p>
  );
}

export default function VoteBreakdown({ summary, compact = false }) {
  const { totals, people, records } = summary;
  return (
    <div className="flex flex-col gap-3">
      <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"}`}>
        <div className="rounded-xl border border-border-subtle bg-surface-card p-4">
          <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-text-muted">Total</span>
          <span className="font-mono text-lg font-bold tabular-nums text-text-primary">{totals.total.toLocaleString()}</span>
        </div>
        {BREAKDOWN.map(([key, label]) => (
          <div key={key} className="rounded-xl border border-border-subtle bg-surface-card p-4">
            <span className="mb-1 block text-xs font-bold uppercase tracking-widest text-text-muted">{label}</span>
            <span className="font-mono text-lg font-bold tabular-nums text-text-primary">{totals[key].toLocaleString()}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-text-muted">
        {people.freeVoters.toLocaleString()} signed-in voter{people.freeVoters === 1 ? "" : "s"} · {records.freeVotes.toLocaleString()} free votes cast · {(records.vipCredits ?? 0).toLocaleString()} days of automatic VIP votes · {records.orders.toLocaleString()} completed payment{records.orders === 1 ? "" : "s"}
        {records.reversedOrders > 0 && ` · ${records.reversedOrders} reversed (their votes taken back)`}
      </p>
      <RecordsCheck summary={summary} />
    </div>
  );
}
