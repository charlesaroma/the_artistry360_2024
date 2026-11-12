/* Event Tickets */
// News & Events posts with their ticket worked out. A link the server holds (`ticketEventId`) always wins; without
// one, the post is matched to a ticket with the same title on the same day (`matchTicketForEvent`), so a
// ticket made for an event shows up on the live site before the server stores links. The public ticket list is
// one shared request, so every card can use this.
import { useEvent, useEvents, useTicketEvents } from "@/store/tanstackStore/queries/site";
import { matchTicketForEvent } from "@/utils/tickets";

/** One event with `ticketEventId` filled in (explicit, else matched, else null). */
export const withTicket = (event, tickets) => (event ? { ...event, ticketEventId: event.ticketEventId || matchTicketForEvent(event, tickets)?.id || null } : event);

export function useTicketedEvents() {
  const events = useEvents();
  const { data: tickets = [] } = useTicketEvents();
  return { ...events, data: (events.data ?? []).map((e) => withTicket(e, tickets)) };
}

export function useTicketedEvent(id) {
  const event = useEvent(id);
  const { data: tickets = [] } = useTicketEvents();
  return { ...event, data: event.data ? withTicket(event.data, tickets) : event.data };
}
