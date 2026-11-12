/* Ticket Call To Action */
// On an event's page: the ticket linked to it (the "Pay for event" button), if there is one. What it says
// follows the ticket's live state (on sale, opens later, sold out, closed).
// No link, a draft or a deleted ticket: nothing at all, so information-only
// events look exactly as they always did.
import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, startingPrice } from "@/utils/tickets";
import { offerNote, useTicketOffer } from "./useTicketOffer";

export default function TicketCta({ ticketEventId }) {
  const offer = useTicketOffer(ticketEventId);
  if (!offer) return null;
  const { ticket, state, left } = offer;

  if (state === "open") {
    return (
      <div className="flex flex-col gap-2">
        <Link to={`/tickets/${ticket.id}`} className="btn btn-primary w-full">
          <Ticket className="h-4 w-4" aria-hidden="true" /> Pay for event
        </Link>
        <p className="text-center text-xs text-text-muted">
          From {priceLabel(startingPrice(ticket), formatUGX)}{left > 0 && ` · ${left} ticket${left === 1 ? "" : "s"} left`}
        </p>
      </div>
    );
  }

  return (
    <p className="flex items-center justify-center gap-2 rounded-xl border border-border-default bg-white/5 px-4 py-3 text-center text-sm font-semibold text-text-secondary">
      <Ticket className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" /> {offerNote(offer)}
    </p>
  );
}
