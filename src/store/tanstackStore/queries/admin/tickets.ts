/* Studio Ticket Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import { checkInTicket, createTicketEvent, deleteTicketEvent, listStudioTicketEvents, listTicketSales, updateTicketEvent } from "../../services/tickets/ticketsApi";
import type { TicketEvent } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";
import { ticketQueries } from "../site/tickets";
import { collectionQueries, type CollectionResource } from "./collection";

export const ticketEventQueries = collectionQueries<TicketEvent>("tickets", listStudioTicketEvents, { label: "tickets" });
export const ticketEventsResource: CollectionResource<TicketEvent, NewRow<TicketEvent>, Partial<TicketEvent>> = {
  noun: "Ticket",
  queries: ticketEventQueries,
  create: createTicketEvent,
  update: updateTicketEvent,
  remove: deleteTicketEvent,
  // The public ticket pages show what the Studio posts.
  alsoInvalidates: [ticketQueries.all()],
  // The page shows "has sales: close it instead" itself.
  handlesErrors: true,
};

export const ticketSalesQuery = (eventId: Id) =>
  queryOptions({
    queryKey: [...adminRoot, "tickets", "sales", eventId] as const,
    queryFn: ({ signal }) => listTicketSales(eventId, { signal }),
    staleTime: 15_000,
    meta: { label: "ticket sales" },
  });

/** Door check-in: the answer is shown on screen, and the sold/used counts refresh. */
export const useCheckInTicket = () =>
  useMutation({ mutationFn: checkInTicket, meta: { handlesErrors: true, invalidates: [[...adminRoot, "tickets"]] } });
