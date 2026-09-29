/* Activity Feed */
import Panel from "@/StudioDashboard/components/Panel";

const TONES = { success: "bg-success", info: "bg-info", gold: "bg-gold", brand: "bg-brand" };

export default function ActivityFeed({ items }) {
  return (
    <Panel title="Recent activity" className="h-full">
      <ul className="-my-2 divide-y divide-border-default">
        {items.map((item) => (
          <li key={`${item.action}-${item.time}`} className="flex min-h-14 items-start gap-3 py-3">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONES[item.tone] ?? "bg-text-muted"}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">{item.action}</p>
              <p className="truncate text-xs text-text-muted">{item.detail}</p>
            </div>
            <span className="shrink-0 text-xs text-text-muted">{item.time}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
