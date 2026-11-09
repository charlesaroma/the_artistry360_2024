/* Event Brief */
import { NavLink } from "react-router-dom";
import { Calendar, CalendarPlus, ExternalLink, MapPin, Tag } from "lucide-react";

import TicketCta from "@/components/tickets/TicketCta";
import Icon from "@/components/ui/Icon";
import { formatDateRange } from "@/utils/format";
import { downloadEventDays } from "@/utils/tickets";

function Fact({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-brand">
        <Icon icon={icon} className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <span className="block text-[11px] font-bold uppercase tracking-widest text-text-muted">{label}</span>
        <span className="text-sm font-medium text-text-primary">{children}</span>
      </div>
    </div>
  );
}

/**
 * The sticky side column: the facts that were entered (date, place, kind) and, for an
 * event, what to do next: Get tickets when it has one, else ask us. News and
 * information posts get no call to action: there is nothing to sign up for.
 */
export default function EventBrief({ event }) {
  const isEvent = event.category === "Event";
  const hasTicketLink = Boolean(event.ticketEventId);

  return (
    <div className="flex flex-col gap-6 lg:col-span-4 lg:sticky lg:top-24">
      <section aria-labelledby="brief-title" className="flex flex-col gap-5 rounded-2xl border border-border-default bg-surface-card/80 p-6 shadow-xl backdrop-blur-xl">
        <h2 id="brief-title" className="border-b border-border-subtle pb-3 text-sm font-bold uppercase tracking-widest text-text-primary">
          {isEvent ? "Event details" : "Details"}
        </h2>

        <div className="flex flex-col gap-4">
          <Fact icon={Calendar} label="Date">{formatDateRange(event.date, event.endDate)}</Fact>
          {event.location && <Fact icon={MapPin} label="Location">{event.location}</Fact>}
          {event.category && <Fact icon={Tag} label="Category">{event.category}</Fact>}
        </div>

        {isEvent && (
          <div className="flex flex-col gap-3 border-t border-border-subtle pt-5">
            {/* Tickets first, when this event has them */}
            <TicketCta ticketEventId={event.ticketEventId} />
            {!hasTicketLink && (
              <NavLink to="/contact" className="btn btn-primary w-full">
                <span>Enquire about this event</span>
                <Icon icon={ExternalLink} className="h-3.5 w-3.5" />
              </NavLink>
            )}
            <button type="button" onClick={() => downloadEventDays(event)} className="btn btn-ghost w-full cursor-pointer">
              <Icon icon={CalendarPlus} className="h-4 w-4" /> Add to calendar
            </button>
          </div>
        )}
      </section>

      {/* Ongoing Opportunities Card */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border-default bg-surface-card/40 p-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-text-primary">Ongoing Opportunities</h3>
        <ul className="flex flex-col gap-3 text-xs text-text-secondary">
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-success"></span>
            <div>
              <NavLink to="/classes" className="font-bold text-text-primary transition-colors hover:text-brand">
                Registration for new acting intake
              </NavLink>
              <p className="mt-0.5 text-[11px] text-text-muted">Enrolments currently open for Term 1</p>
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"></span>
            <div>
              <NavLink to="/profile" className="font-bold text-text-primary transition-colors hover:text-brand">
                Actors profiling at The Artistry360
              </NavLink>
              <p className="mt-0.5 text-[11px] text-text-muted">Showcase your monologue and portfolio</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
