/* Activity Feed */
import Panel from "@/StudioDashboard/components/Panel";
import { timeAgo } from "@/utils/format";

const TONES = { success: "bg-success", info: "bg-info", gold: "bg-gold", brand: "bg-brand" };

/** The last month's events, newest first: payments (Finance only), members, enquiries, bookings, requests, campaigns ending. */
export default function ActivityFeed({ items }) {
  return (
    <Panel title="Recent activity" className="h-full">
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">Nothing in the last 30 days.</p>
      ) : (
        <ul className="-my-2 divide-y divide-border-default">
          {items.map((item) => (
            <li key={item.id} className="flex min-h-14 items-start gap-3 py-3">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONES[item.tone] ?? "bg-text-muted"}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text-primary">{item.action}</p>
                <p className="truncate text-xs text-text-muted">{item.detail}</p>
              </div>
              <time dateTime={item.at} className="shrink-0 text-xs text-text-muted">{timeAgo(item.at)}</time>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
