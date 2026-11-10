/* Tickets (list) */
// /tickets: the tickets on sale. The Studio posts them (Website > Tickets).
// An asymmetric opening: what this is on the left, the next event as a poster
// on the right; the rest follow as tickets.
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, MapPin, QrCode, Smartphone, Ticket } from "lucide-react";

import Countdown from "@/components/tickets/Countdown";
import PosterImage from "@/components/ui/PosterImage";
import PageLoader from "@/components/ui/PageLoader";
import { useTicketEvents } from "@/store/tanstackStore/queries/site";
import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, startingPrice, ticketWhenRange } from "@/utils/tickets";
import TicketCard from "@/components/tickets/TicketCard";

const STEPS = [
  { Icon: Ticket, title: "Choose", text: "Pick your tickets" },
  { Icon: Smartphone, title: "Pay", text: "MTN MoMo, Airtel or card" },
  { Icon: QrCode, title: "Scan", text: "Show the QR at the door" },
];

/** The next event: its whole poster beside the facts (stacked on a phone). */
function Featured({ event }) {
  const when = ticketWhenRange(event.startsAt, event.endsAt);
  const from = startingPrice(event);
  return (
    <Link to={`/tickets/${event.id}`} className="rise-in group relative isolate grid overflow-hidden rounded-[2rem] bg-surface-card ring-1 ring-white/10 transition-shadow duration-300 hover:ring-brand/40 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <PosterImage fill src={event.image} className="aspect-[4/3] sm:aspect-auto sm:min-h-[26rem]" imgClassName="transition-transform duration-1000 group-hover:scale-[1.03]" />
      <span className="flex flex-col justify-end gap-3 p-6 sm:p-8">
        <span className="w-fit rounded-full bg-brand px-3 py-1 text-caption font-bold uppercase tracking-widest text-black">Next up</span>
        <Countdown startsAt={event.startsAt} />
        <span className="text-title text-text-primary">{event.title}</span>
        <span className="flex flex-wrap gap-x-5 gap-y-1 text-small text-text-secondary">
          {when && <span className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-brand" aria-hidden="true" /> {when}</span>}
          {event.venue && <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" aria-hidden="true" /> {event.venue}</span>}
        </span>
        <span className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <span className="flex flex-col">
            <span className="font-mono text-lg font-bold text-text-primary">{from === 0 ? "Free entry" : `From ${priceLabel(from, formatUGX)}`}</span>
            {event.types.length > 1 && <span className="text-caption text-text-muted">{event.types.length} ticket options</span>}
          </span>
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-xs font-bold uppercase tracking-widest text-black transition-transform group-hover:translate-x-0.5">
            Get tickets <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export default function TicketsPage() {
  const { data: events = [], isLoading } = useTicketEvents();
  // Soonest first; an event with no date goes last.
  const sorted = [...events].sort((a, b) => (a.startsAt ? new Date(a.startsAt).getTime() : Infinity) - (b.startsAt ? new Date(b.startsAt).getTime() : Infinity));
  const [featured, ...rest] = sorted;

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end">
          <header className="flex flex-col gap-6">
            <p className="eyebrow">Tickets</p>
            <h1 className="text-title text-text-primary">Get your ticket</h1>
            <p className="max-w-md text-lead text-text-secondary">Premieres, showcases and live nights from The Artistry360. Your ticket arrives by email, with a QR code that gets you in.</p>
            <ol className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
              {STEPS.map(({ Icon, title, text }, i) => (
                <li key={title} className="flex flex-col gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand"><Icon className="h-4 w-4" aria-hidden="true" /> {i + 1}. {title}</span>
                  <span className="text-small text-text-muted">{text}</span>
                </li>
              ))}
            </ol>
          </header>
          {featured && <Featured event={featured} />}
        </div>

        {isLoading ? (
          <PageLoader />
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/15 py-20 text-center text-text-muted">
            <Ticket className="h-10 w-10 opacity-40" aria-hidden="true" />
            <p className="text-sm font-bold uppercase tracking-widest">No tickets on sale right now</p>
            <p className="max-w-sm text-sm">New events are announced here and on our social pages.</p>
          </div>
        ) : (
          rest.length > 0 && (
            <section aria-labelledby="more-events" className="flex flex-col gap-6">
              <h2 id="more-events" className="eyebrow">Also on sale</h2>
              <ul className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {rest.map((e, i) => <li key={e.id} className="flex"><div className="flex w-full flex-col"><TicketCard event={e} index={i + 1} /></div></li>)}
              </ul>
            </section>
          )
        )}
      </div>
    </div>
  );
}
