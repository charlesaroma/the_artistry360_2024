/* More Events */
import { Link, NavLink } from "react-router-dom";

import TicketBadge from "@/components/tickets/TicketBadge";
import { formatDateRange } from "@/utils/format";

/** Up to three other published items under the story; each card is a link. */
export default function MoreEvents({ events }) {
  if (!events.length) return null;
  return (
    <div className="mt-24 pt-16 border-t border-border-default">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <span className="text-brand font-bold uppercase tracking-widest text-xs">Discover More</span>
          <h3 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight mt-1">More News & Events</h3>
        </div>
        {/* View All jumps to the news section on the home page. */}
        <NavLink to="/#news-section" className="text-brand hover:text-brand-light text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-1.5">
          <span>View All</span>
          <span aria-hidden="true">→</span>
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.map((item) => (
          <Link
            key={item.id}
            to={`/events/${item.id}`}
            className="group bg-surface-card border border-border-default rounded-2xl overflow-hidden shadow-xl hover:border-brand/50 transition-all duration-300 flex flex-col backdrop-blur-md"
          >
            {/* Cover with its category badge. */}
            <div className="w-full h-48 overflow-hidden relative">
              <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              {item.ticketEventId && <TicketBadge ticketEventId={item.ticketEventId} />}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-surface-primary/80 backdrop-blur-sm text-brand rounded-full text-xs font-bold uppercase tracking-widest border border-border-subtle">
                  {item.category || "Event"}
                </span>
              </div>
            </div>
            <div className="p-6 flex flex-col grow">
              <h4 className="text-subheading text-text-primary mb-2 group-hover:text-brand transition-colors line-clamp-2">{item.title}</h4>
              <p className="text-brand/80 text-xs font-bold tracking-wider mb-3">{formatDateRange(item.date, item.endDate)}</p>
              <p className="text-text-secondary text-xs leading-relaxed line-clamp-2">{item.description}</p>
              <div className="mt-auto pt-4">
                <span className="text-brand text-xs font-bold uppercase tracking-widest flex items-center gap-2 group-hover:gap-3 transition-all">
                  Read Story <span className="text-sm" aria-hidden="true">→</span>
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
