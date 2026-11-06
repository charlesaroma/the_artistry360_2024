/* Ticket Card */
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, MapPin } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, ticketWhen } from "@/utils/tickets";

/** One ticket on the list: image, what it is, when and where, and the price to start from. */
export default function TicketCard({ event }) {
  const closed = event.status === "Closed";
  const unavailable = closed || event.soldOut;
  const when = ticketWhen(event.startsAt);

  return (
    <Link
      to={`/tickets/${event.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/8 transition-all duration-300 hover:shadow-[0_18px_50px_rgb(0_0_0/0.5)] hover:ring-brand/40"
    >
      <span className="relative block aspect-[4/3] shrink-0 overflow-hidden">
        <img src={event.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        {unavailable && (
          <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-caption font-bold uppercase tracking-widest text-text-primary backdrop-blur-sm">
            {closed ? "Sales closed" : "Sold out"}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-3 p-5">
        <span className="text-subheading text-text-primary">{event.title}</span>
        <span className="flex flex-col gap-1.5 text-small text-text-secondary">
          {when && <span className="flex items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {when}</span>}
          {event.venue && <span className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {event.venue}</span>}
        </span>
        <span className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="text-small text-text-muted">
            {event.fromUGX === 0 ? <strong className="text-base text-text-primary">Free entry</strong> : <>From <strong className="font-mono text-base text-text-primary">{priceLabel(event.fromUGX, formatUGX)}</strong></>}
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand">
            {unavailable ? "Details" : "Get tickets"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  );
}
