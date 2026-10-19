/* Live Class Timetable */
import { Link } from "react-router-dom";
import { CalendarClock, Clock, Radio } from "lucide-react";

import { useUpcomingClasses } from "@/store/tanstackStore/queries/site";
import { formatUGX } from "@/utils/formatCurrency";

// Formatters made once, not per render.
const day = new Intl.DateTimeFormat("en-UG", { weekday: "short", day: "numeric", month: "short" });
const weekday = new Intl.DateTimeFormat("en-UG", { weekday: "short" });
const time = new Intl.DateTimeFormat("en-UG", { hour: "numeric", minute: "2-digit" });
// Short labels; pay-per-view shows its price instead.
const ACCESS = { free: "Free", subscription: "Members" };

/**
 * The academy's live classes, scheduled in the Studio (Website › Live
 * Classes). Streaming stays on its own site; this is the timetable.
 */
export default function LiveTimetable() {
  const { data: classes = [] } = useUpcomingClasses();

  return (
    <section className="shell section-y" aria-labelledby="timetable-heading">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow mb-3">Live classes</p>
          <h2 id="timetable-heading" className="text-title text-text-primary">Train live with our coaches</h2>
        </div>
        <Link to="/contact" className="btn btn-ghost self-start md:self-auto">Enquire to join</Link>
      </div>

      {classes.length ? (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id} className="flex gap-5 rounded-2xl border border-border-default bg-surface-card/60 p-5 md:p-6">
              {/* Date Block: weekday over day of the month, like a tear-off calendar. */}
              <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-brand/10 py-3 text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-brand">{weekday.format(new Date(c.startsAt))}</span>
                <span className="text-heading text-text-primary">{new Date(c.startsAt).getDate()}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-subheading text-text-primary">{c.title}</h3>
                <p className="mt-1 text-sm text-text-secondary">{c.instructor}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />{day.format(new Date(c.startsAt))} · {time.format(new Date(c.startsAt))}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{c.durationMinutes} min</span>
                  <span className="flex items-center gap-1.5"><Radio className="h-3.5 w-3.5" aria-hidden="true" />{c.tier === "ppv" ? formatUGX(c.priceUGX) : ACCESS[c.tier]}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        // Nothing scheduled: point to the contact page instead.
        <p className="text-text-secondary">No live classes are scheduled right now. <Link to="/contact" className="text-brand hover:underline">Ask about the next intake</Link>.</p>
      )}
    </section>
  );
}
