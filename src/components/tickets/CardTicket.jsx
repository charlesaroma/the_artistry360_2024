/* Card Ticket */
// The ticket action on an event card: a Get tickets button while the linked ticket is on sale, a short note
// while it is not (opens later, sold out, closed), and nothing at all when the event has no ticket. Sits above
// the card's own link, so tapping it goes to the ticket page and tapping anywhere else opens the event.
import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, startingPrice } from "@/utils/tickets";
import { offerNote, useTicketOffer } from "./useTicketOffer";

export default function CardTicket({ ticketEventId }) {
  const offer = useTicketOffer(ticketEventId);
  if (!offer) return null;
  const { ticket, state, left } = offer;

  if (state !== "open") {
    return (
      <p className="relative z-10 flex items-center gap-2 text-xs font-semibold text-text-muted">
        <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {offerNote(offer)}
      </p>
    );
  }
  return (
    <div className="relative z-10 flex flex-col gap-1.5">
      <Link to={`/tickets/${ticket.id}`} className="btn btn-primary w-full">
        <Ticket className="h-4 w-4" aria-hidden="true" /> Get tickets
      </Link>
      <p className="text-center text-xs text-text-muted">
        From {priceLabel(startingPrice(ticket), formatUGX)}{left > 0 && ` · ${left} left`}
      </p>
    </div>
  );
}
