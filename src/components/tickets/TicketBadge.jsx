/* Ticket Badge */
// A small "Tickets available" pill on an event's card, only while its linked
// ticket can actually be bought. It reads the public ticket list (one shared
// request for every card), and is mounted only for events that have a link.
import { Ticket } from "lucide-react";

import { useTicketEvents } from "@/store/tanstackStore/queries/site";
import { ticketState } from "@/utils/tickets";

export default function TicketBadge({ ticketEventId }) {
  const { data: tickets = [] } = useTicketEvents();
  const ticket = tickets.find((t) => t.id === ticketEventId);
  if (!ticket || ticketState(ticket) !== "open") return null;
  return (
    <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-xs font-bold uppercase tracking-widest text-surface-primary shadow-lg">
      <Ticket className="h-3.5 w-3.5" aria-hidden="true" /> Tickets available
    </span>
  );
}
