/* Voting Snapshot */
import Panel from "@/StudioDashboard/components/Panel";
import { daysLeft } from "@/utils/voting";

export default function VotingSnapshot({ voting }) {
  const max = Math.max(1, ...voting.live.map((c) => c.totalVotes));
  return (
    <Panel title="Live campaigns" action={{ label: "Manage", to: "/studio/voting/campaigns?status=ongoing" }} className="h-full">
      {voting.live.length ? (
        <ul className="flex flex-col gap-4">
          {voting.live.map((c) => (
            <li key={c.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <span className="truncate text-sm font-semibold text-text-primary">{c.title}</span>
                <span className="shrink-0 text-xs tabular-nums text-text-muted">{c.totalVotes.toLocaleString()} votes · {daysLeft(c.endDate, c.endTime)}d left</span>
              </div>
              {/* A single-series magnitude bar; the number beside it carries the value */}
              <div className="h-1.5 overflow-hidden rounded-full bg-border-default" aria-hidden="true">
                <div className="h-full rounded-full bg-brand" style={{ width: `${(c.totalVotes / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">No campaigns are live.</p>
      )}
    </Panel>
  );
}
