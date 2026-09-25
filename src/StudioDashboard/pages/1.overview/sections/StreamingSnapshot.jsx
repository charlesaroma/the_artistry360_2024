/* Streaming Snapshot */
import { Link } from "react-router-dom";
import { CalendarClock, Clapperboard } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";
import { formatDateTime } from "@/utils/format";

export default function StreamingSnapshot({ streaming }) {
  return (
    <Panel title="Streaming" action={{ label: "Open", to: "/studio/streaming" }} className="h-full" bodyClassName="flex flex-col gap-6">
      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-text-muted">Next live classes</h3>
        {streaming.upcomingClasses.length ? (
          <ul className="flex flex-col gap-2">
            {streaming.upcomingClasses.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                <CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{c.title}</span>
                <span className="shrink-0 text-xs text-text-muted">{formatDateTime(c.startsAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-text-muted">Nothing scheduled. <Link to="/studio/streaming?tab=live" className="text-brand hover:underline">Schedule a class</Link></p>
        )}
      </div>
      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-text-muted">Most watched</h3>
        <ol className="flex flex-col gap-2">
          {streaming.topTitles.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3">
              <span className="w-4 shrink-0 text-xs font-bold tabular-nums text-text-muted">{i + 1}</span>
              <Clapperboard className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{t.title}</span>
              <span className="shrink-0 text-xs tabular-nums text-text-muted">{(t.views ?? 0).toLocaleString()} views</span>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
