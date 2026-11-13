/* Ticket Offer */
// What an event's linked ticket can do right now, for the Get tickets button and
// the mobile bar. `null` when there is no link, or the ticket is a draft or gone,
// so information-only events show nothing.
import { useTicketEventQuiet } from "@/store/tanstackStore/queries/site";
import { isUnlimitedLeft, ticketState } from "@/utils/tickets";

export function useTicketOffer(ticketEventId) {
  const { data: ticket } = useTicketEventQuiet(ticketEventId || undefined);
  if (!ticketEventId || !ticket) return null;
  const state = ticketState(ticket);
  const open = ticket.types.filter((t) => t.window === "open");
  // A no-limit type has no meaningful count: say nothing rather than "99,998 left".
  const unlimited = open.some((t) => isUnlimitedLeft(t.seatsLeft));
  const left = unlimited ? 0 : open.reduce((n, t) => n + t.seatsLeft, 0);
  const opens = ticket.types
    .filter((t) => t.window === "upcoming" && t.onSaleFrom)
    .map((t) => new Date(t.onSaleFrom))
    .sort((a, b) => a - b)[0];
  return { ticket, state, left, unlimited, opens };
}

/** The note shown instead of a button while tickets cannot be bought. */
export const offerNote = ({ state, opens }) => ({
  upcoming: opens ? `Tickets on sale from ${opens.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : "Tickets on sale soon",
  soldout: "Sold out",
  closed: "Ticket sales are closed",
}[state]);
