/* Event Card */
// One News & Events card, on the home page and under a story. The title link covers the whole card (so a tap
// anywhere opens the event) while the ticket action sits above it as its own button: a button cannot live
// inside a link, and visitors should reach the tickets without opening the story first.
import { Link } from "react-router-dom";

import CardTicket from "@/components/tickets/CardTicket";
import PosterImage from "@/components/ui/PosterImage";
import { formatDateRange } from "@/utils/format";

export default function EventCard({ event, compact = false }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-default bg-surface-card shadow-xl backdrop-blur-md transition-all duration-300 focus-within:border-brand/50 hover:border-brand/50">
      <PosterImage fill src={event.image} alt="" className={compact ? "h-48 w-full" : "h-52 w-full"} imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />

      <div className="flex grow flex-col p-6">
        <div className="mb-3">
          <span className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand">
            {event.category || "Event"}
          </span>
        </div>
        <h3 className={`mb-2 text-subheading text-text-primary transition-colors group-hover:text-brand ${compact ? "line-clamp-2" : ""}`}>
          <Link to={`/events/${event.id}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {event.title}
          </Link>
        </h3>
        <p className={`mb-4 font-bold tracking-wider text-brand/80 ${compact ? "text-xs" : "text-sm"}`}>{formatDateRange(event.date, event.endDate)}</p>
        <p className={`leading-relaxed text-text-secondary ${compact ? "line-clamp-2 text-xs" : "line-clamp-3 text-sm"}`}>{event.description}</p>

        <div className="mt-auto flex flex-col gap-4 pt-6">
          <CardTicket ticketEventId={event.ticketEventId} />
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand transition-all group-hover:gap-3">
            {compact ? "Read Story" : "Read More"} <span className="text-lg" aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </article>
  );
}
