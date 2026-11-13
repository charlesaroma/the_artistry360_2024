/* Event Tickets */
// News & Events posts with their ticket worked out. A link the server holds (`ticketEventId`) always wins; without
// one, the post is matched to a ticket with the same title on the same day (`matchTicketForEvent`), so a
// ticket made for an event shows up on the live site before the server stores links. The public ticket list is
// one shared request, so every card can use this.
import { useEvent, useEvents, useEventsQuiet, useTicketEventsQuiet } from "@/store/tanstackStore/queries/site";
import { matchTicketForEvent } from "@/utils/tickets";

/** One event with `ticketEventId` filled in (explicit, else matched, else null). */
export const withTicket = (event, tickets) => (event ? { ...event, ticketEventId: event.ticketEventId || matchTicketForEvent(event, tickets)?.id || null } : event);

const useEventsRead = (quiet) => (quiet ? useEventsQuiet() : useEvents()); // eslint-disable-line react-hooks/rules-of-hooks -- `quiet` never changes for a component

/**
 * `quiet`: the list is not the page's own data (the posts under a story), so a failed read leaves the page drawn
 * without it. The ticket list is always quiet: it only adds buttons, and must never take a page down.
 */
export function useTicketedEvents({ quiet = false } = {}) {
  // One read, loud or quiet (two readers of the same data would make the loud one win).
  const events = useEventsRead(quiet);
  const { data: tickets = [] } = useTicketEventsQuiet();
  return { ...events, data: (events.data ?? []).map((e) => withTicket(e, tickets)) };
}

export function useTicketedEvent(id) {
  const event = useEvent(id);
  const { data: tickets = [] } = useTicketEventsQuiet();
  return { ...event, data: event.data ? withTicket(event.data, tickets) : event.data };
}
