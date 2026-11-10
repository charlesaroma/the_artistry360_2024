/* Ticket Overview */
// The read-only part of a ticket's page: the whole poster, the headline, when and
// where, what it is for and the house rules. The public ticket page and the Studio's
// preview both render this, so a preview is exactly what buyers read. The buying
// panel sits beside it on the public page.
import { CalendarClock, MapPin, Ticket } from "lucide-react";

import Countdown from "@/components/tickets/Countdown";
import PosterImage from "@/components/ui/PosterImage";
import { formatUGX } from "@/utils/formatCurrency";
import { DEFAULT_TERMS, startingPrice, ticketWhenRange } from "@/utils/tickets";

function Fact({ Icon, label, children, compact }) {
  return (
    <div className={compact ? "flex items-start gap-3" : "flex items-start gap-3 sm:px-5 sm:first:pl-0"}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">{label}</dt>
        <dd className="text-small font-semibold text-text-primary">{children}</dd>
      </div>
    </div>
  );
}

/** `compact` stacks the facts, for a narrow column (the editor's live preview). */
export default function TicketOverview({ event, compact = false }) {
  const when = ticketWhenRange(event.startsAt, event.endsAt);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6">
        {/* The whole poster, any shape, with nothing drawn over it. The date is in the facts below. */}
        {event.image ? (
          <PosterImage src={event.image} alt={event.title} natural className="w-full rounded-[2rem] ring-1 ring-white/10" />
        ) : (
          <div className="grid min-h-64 w-full place-items-center rounded-[2rem] border border-dashed border-white/15 text-small text-text-muted">The poster shows here</div>
        )}
        <header className="flex flex-col gap-3">
          <Countdown startsAt={event.startsAt} />
          {event.category && <p className="eyebrow">{event.category}</p>}
          <h1 className={compact ? "text-heading text-text-primary" : "text-title text-text-primary"}>{event.title}</h1>
          <p className="text-small text-text-secondary">Organised by <span className="font-semibold text-text-primary">{event.organizer || "The Artistry360"}</span></p>
        </header>
      </div>

      <dl className={compact ? "grid grid-cols-1 gap-4 border-y border-white/10 py-5" : "grid grid-cols-1 gap-5 border-y border-white/10 py-5 sm:grid-cols-3 sm:divide-x sm:divide-white/10"}>
        <Fact compact={compact} Icon={CalendarClock} label="When">{when || "To be announced"}</Fact>
        <Fact compact={compact} Icon={MapPin} label="Where">{event.venue || "To be announced"}</Fact>
        <Fact compact={compact} Icon={Ticket} label="Entry">{startingPrice(event) === 0 ? "Free" : `From ${formatUGX(startingPrice(event))}`}</Fact>
      </dl>

      <div className="max-w-[65ch]">
        <h2 className="eyebrow mb-3">About this event</h2>
        <p className="whitespace-pre-line text-lead leading-relaxed text-text-secondary">{event.description}</p>
      </div>

      <div className="max-w-[65ch] border-t border-white/10 pt-6">
        <h2 className="eyebrow mb-3">Good to know</h2>
        <p className="whitespace-pre-line text-small leading-relaxed text-text-muted">{event.terms || DEFAULT_TERMS}</p>
      </div>
    </div>
  );
}
