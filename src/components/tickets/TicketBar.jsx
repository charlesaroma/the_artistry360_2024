/* Ticket Bar */
// Phones only: while an event's ticket is on sale, a bar pinned to the bottom of
// the screen so "Pay for event" is always one tap away (the button in the brief is
// far down the page on a phone). Portalled to the body so no page layout can
// hide it, and it sits under dialogs and toasts.
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel, startingPrice } from "@/utils/tickets";
import { useTicketOffer } from "./useTicketOffer";

export default function TicketBar({ ticketEventId }) {
  const offer = useTicketOffer(ticketEventId);
  if (!offer || offer.state !== "open") return null;
  const { ticket } = offer;
  return createPortal(
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-surface-primary/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-text-primary">{ticket.title}</p>
          <p className="text-xs text-text-muted">From {priceLabel(startingPrice(ticket), formatUGX)}</p>
        </div>
        <Link to={`/tickets/${ticket.id}`} className="btn btn-primary shrink-0">
          <Ticket className="h-4 w-4" aria-hidden="true" /> Pay for event
        </Link>
      </div>
    </div>,
    document.body,
  );
}
