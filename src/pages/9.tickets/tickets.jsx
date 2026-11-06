/* Tickets (list) */
// /tickets: the tickets on sale. The Studio posts them (Website > Tickets).
import { Ticket } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import { useTicketEvents } from "@/store/tanstackStore/queries/site";
import TicketCard from "./sections/TicketCard";

export default function TicketsPage() {
  const { data: events = [], isLoading } = useTicketEvents();

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-[clamp(2rem,4vw,3.5rem)]">
        <header className="max-w-2xl">
          <p className="eyebrow mb-3">Tickets</p>
          <h1 className="text-title text-text-primary">Get your seat</h1>
          <p className="mt-4 text-lead text-text-secondary">Premieres, showcases and events from The Artistry360. Pay with MTN MoMo, Airtel Money or card, and your tickets arrive by email.</p>
        </header>

        {isLoading ? (
          <PageLoader />
        ) : events.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center text-text-muted">
            <Ticket className="h-10 w-10 opacity-40" aria-hidden="true" />
            <p className="text-sm font-bold uppercase tracking-widest">No tickets on sale right now</p>
            <p className="max-w-sm text-sm">New events are announced here and on our social pages.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <li key={e.id} className="flex"><div className="flex w-full flex-col"><TicketCard event={e} /></div></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
