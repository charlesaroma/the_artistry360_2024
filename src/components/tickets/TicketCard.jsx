/* Ticket Card */
// An event on the list, shaped like a ticket: the picture and details on one
// side, a perforated stub with the price and the call to action on the other.
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, MapPin } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, startingPrice, ticketWhenRange } from "@/utils/tickets";
import PosterImage from "@/components/ui/PosterImage";

export default function TicketCard({ event, index = 0 }) {
  const closed = event.status === "Closed";
  const unavailable = closed || event.soldOut;
  const when = ticketWhenRange(event.startsAt, event.endsAt);
  const from = startingPrice(event);

  return (
    <Link
      to={`/tickets/${event.id}`}
      style={{ "--i": index }}
      className="rise-in group relative flex flex-col overflow-hidden rounded-3xl bg-surface-card ring-1 ring-white/8 transition-[box-shadow,transform,--tw-ring-color] duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_60px_rgb(0_0_0/0.55)] hover:ring-brand/40 active:translate-y-0 sm:flex-row"
    >
      {/* The poster fills its frame (the upper part shows); the ticket's page shows it whole. */}
      <PosterImage fill src={event.image} loading="lazy" className="aspect-[16/10] shrink-0 sm:aspect-auto sm:w-[44%]" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />

      <span className="relative flex min-w-0 flex-1 flex-col gap-3 p-5 sm:border-l sm:border-dashed sm:border-white/20 sm:p-6">
        {/* Side by side, the tear line runs down between picture and details. */}
        <span aria-hidden="true" className="absolute -left-[10px] -top-[10px] hidden h-5 w-5 rounded-full bg-surface-primary sm:block" />
        <span aria-hidden="true" className="absolute -bottom-[10px] -left-[10px] hidden h-5 w-5 rounded-full bg-surface-primary sm:block" />
        <span className="flex flex-wrap items-center gap-2">
          {event.category && <span className="text-caption font-bold uppercase tracking-widest text-brand">{event.category}</span>}
          {unavailable && (
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-caption font-bold uppercase tracking-widest text-text-primary">
              {closed ? "Sales closed" : "Sold out"}
            </span>
          )}
        </span>
        <span className="text-heading text-text-primary">{event.title}</span>
        <span className="flex flex-col gap-1.5 text-small text-text-secondary">
          {when && <span className="flex items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {when}</span>}
          {event.venue && <span className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> <span className="truncate">{event.venue}</span></span>}
        </span>

        {/* The stub: a dashed tear line with a notch at each end. */}
        <span className="relative mt-auto flex items-end justify-between gap-3 border-t border-dashed border-white/20 pt-4 sm:border-solid sm:border-white/10">
          <span aria-hidden="true" className="absolute -left-[calc(1.25rem+10px)] -top-[10px] h-5 w-5 rounded-full bg-surface-primary sm:hidden" />
          <span aria-hidden="true" className="absolute -right-[calc(1.25rem+10px)] -top-[10px] h-5 w-5 rounded-full bg-surface-primary sm:hidden" />
          <span className="flex flex-col">
            <span className="text-caption font-bold uppercase tracking-widest text-text-muted">{from === 0 ? "Entry" : "From"}</span>
            <strong className="font-mono text-lg text-text-primary">{from === 0 ? "Free" : priceLabel(from, formatUGX)}</strong>
            {event.types.length > 1 && <span className="text-caption text-text-muted">{event.types.length} ticket options</span>}
          </span>
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand/10 px-4 text-xs font-bold uppercase tracking-widest text-brand transition-colors group-hover:bg-brand group-hover:text-black">
            {unavailable ? "Details" : "Get tickets"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  );
}
