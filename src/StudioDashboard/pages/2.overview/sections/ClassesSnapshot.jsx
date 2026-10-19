/* Live Classes Snapshot */
import { Link } from "react-router-dom";
import { CalendarClock } from "lucide-react";

import Panel from "@/StudioDashboard/components/Panel";
import { formatDateTime } from "@/utils/format";

// The next scheduled live classes, with a way to schedule one when there are none.
export default function ClassesSnapshot({ academy }) {
  const list = academy.upcomingClasses;
  return (
    <Panel title="Next live classes" action={{ label: "Timetable", to: "/studio/live-classes" }} className="h-full">
      {list.length ? (
        <ul className="flex flex-col gap-3">
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-3">
              <CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{c.title}</span>
              <span className="shrink-0 text-xs text-text-muted">{formatDateTime(c.startsAt)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">Nothing scheduled. <Link to="/studio/live-classes" className="text-brand hover:underline">Schedule a class</Link></p>
      )}
    </Panel>
  );
}
