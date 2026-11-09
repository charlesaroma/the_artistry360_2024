/* Ticket Call To Action */
// On an event's page: the ticket linked to it, if there is one. What it says
// follows the ticket's live state (on sale, opens later, sold out, closed).
// No link, a draft or a deleted ticket: nothing at all, so information-only
// events look exactly as they always did.
import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

import { useTicketEvent } from "@/store/tanstackStore/queries/site";
import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, ticketState } from "@/utils/tickets";

export default function TicketCta({ ticketEventId }) {
  const { data: ticket } = useTicketEvent(ticketEventId || undefined);
  if (!ticketEventId || !ticket) return null;

  const state = ticketState(ticket);
  const left = ticket.types.filter((t) => t.window === "open").reduce((n, t) => n + t.seatsLeft, 0);
  const opens = ticket.types
    .filter((t) => t.window === "upcoming" && t.onSaleFrom)
    .map((t) => new Date(t.onSaleFrom))
    .sort((a, b) => a - b)[0];

  if (state === "open") {
    return (
      <div className="flex flex-col gap-2">
        <Link to={`/tickets/${ticket.id}`} className="btn btn-primary w-full">
          <Ticket className="h-4 w-4" aria-hidden="true" /> Get tickets
        </Link>
        <p className="text-center text-xs text-text-muted">
          From {priceLabel(ticket.fromUGX, formatUGX)}{left > 0 && ` · ${left} seat${left === 1 ? "" : "s"} left`}
        </p>
      </div>
    );
  }

  const note = {
    upcoming: opens ? `Tickets on sale from ${opens.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : "Tickets on sale soon",
    soldout: "Sold out",
    closed: "Ticket sales are closed",
  }[state];

  return (
    <p className="flex items-center justify-center gap-2 rounded-xl border border-border-default bg-white/5 px-4 py-3 text-center text-sm font-semibold text-text-secondary">
      <Ticket className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" /> {note}
    </p>
  );
}
