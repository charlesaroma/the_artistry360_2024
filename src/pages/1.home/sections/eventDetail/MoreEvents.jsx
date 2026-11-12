/* More Events */
import { NavLink } from "react-router-dom";

import EventCard from "@/components/news/EventCard";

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
          <EventCard key={item.id} event={item} compact />
        ))}
      </div>
    </div>
  );
}
