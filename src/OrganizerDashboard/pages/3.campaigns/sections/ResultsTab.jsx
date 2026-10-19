/* Results Tab */
import TotalTile from "@/components/dashboard/payments/TotalTile";
import PageLoader from "@/components/ui/PageLoader";
import { useMyResults } from "@/store/tanstackStore/queries/organizer";
import { formatUGX } from "@/utils/formatCurrency";

const dayLabel = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Paid votes per day for the last two weeks, with the numbers as a table for screen readers. */
function DailyChart({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.votes));
  if (daily.every((d) => d.votes === 0)) {
    return (
      <figure className="rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:p-6">
        <figcaption className="text-sm font-bold text-text-primary">Paid votes, last 14 days</figcaption>
        <p className="mt-2 text-sm text-text-muted">No paid votes in the last two weeks. Share the posters from Promote to bring voters in.</p>
      </figure>
    );
  }
  return (
    <figure className="rounded-3xl border border-white/8 bg-surface-card/60 p-5 md:p-6">
      <figcaption className="mb-4 text-sm font-bold text-text-primary">Paid votes, last 14 days</figcaption>
      <div className="flex h-40 items-end gap-1.5" aria-hidden="true">
        {daily.map((d) => (
          <div key={d.date} className="group relative flex flex-1 flex-col items-center justify-end">
            <span className="pointer-events-none absolute -top-6 hidden whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 text-xs text-white group-hover:block">{d.votes.toLocaleString()}</span>
            <div className="w-full rounded-t-md bg-brand/80 transition-colors group-hover:bg-brand" style={{ height: `${Math.max(d.votes ? 4 : 1, (d.votes / max) * 100)}%`, opacity: d.votes ? 1 : 0.25 }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-text-muted" aria-hidden="true">
        <span>{dayLabel(daily[0].date)}</span>
        <span>Today</span>
      </div>
      <table className="sr-only">
        <caption>Paid votes per day</caption>
        <thead><tr><th>Day</th><th>Votes</th><th>Amount</th></tr></thead>
        <tbody>{daily.map((d) => <tr key={d.date}><td>{dayLabel(d.date)}</td><td>{d.votes}</td><td>{formatUGX(d.amountUGX)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

/** The live standings and the numbers behind them. Refreshes every 30 seconds. */
export default function ResultsTab({ campaign }) {
  const { data: r, isLoading } = useMyResults(campaign.id);
  if (isLoading || !r) return <PageLoader className="min-h-60" />;
  const top = Math.max(1, r.standings[0]?.votes ?? 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <TotalTile label="Total votes" value={r.totalVotes.toLocaleString()} detail={r.carriedVotes ? `${r.carriedVotes.toLocaleString()} counted before the platform` : undefined} />
        <TotalTile label="Paid votes" value={r.paidVotes.toLocaleString()} detail={`${r.payments} payments`} />
        <TotalTile label="Free and VIP votes" value={r.freeVotes.toLocaleString()} detail={`${r.vipBuyers} VIP voters`} />
        <TotalTile label="Revenue" value={formatUGX(r.revenueUGX)} tone="text-success" detail="Completed payments" />
      </div>

      <DailyChart daily={r.daily} />

      <section aria-labelledby="board-title" className="rounded-3xl border border-white/8 bg-surface-card/60">
        <h2 id="board-title" className="border-b border-white/8 px-5 py-4 text-sm font-bold text-text-primary">Leaderboard</h2>
        {r.standings.length === 0 ? (
          <p className="p-5 text-sm text-text-muted">No participants yet.</p>
        ) : (
          <ol className="divide-y divide-white/5">
            {r.standings.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                <span className="w-6 shrink-0 text-center font-mono text-sm font-bold text-text-muted">{i + 1}</span>
                {p.photo ? <img src={p.photo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="h-10 w-10 shrink-0 rounded-full bg-white/10" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-text-primary">{p.fullName} <span className="font-normal text-text-muted">· No. {p.number}</span></span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/8"><span className="block h-full rounded-full bg-brand" style={{ width: `${(p.votes / top) * 100}%` }} /></span>
                </span>
                <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-text-primary">{p.votes.toLocaleString()}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
