/* Site Ticket Queries */
import { queryOptions, skipToken, useMutation } from "@tanstack/react-query";

import { buyTickets, getTicketEvent, listTicketEvents, unlockTicketType } from "../../services/tickets/ticketsApi";
import { siteRoot } from "../keys";

export const ticketQueries = {
  all: () => [...siteRoot, "tickets"] as const,
  list: () =>
    queryOptions({
      queryKey: [...ticketQueries.all(), "list"] as const,
      queryFn: ({ signal }) => listTicketEvents({ signal }),
      // Seats change as people buy: look again sooner than most public data.
      staleTime: 30_000,
      meta: { label: "tickets" },
    }),
  detail: (id: string | undefined) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), "detail", id] as const,
      queryFn: id ? ({ signal }) => getTicketEvent(id, { signal }) : skipToken,
      retry: false,
      staleTime: 30_000,
      meta: { label: "this ticket" },
    }),
};

/** Buying refreshes the seats left. The page shows its own error (sold out, a missing field). */
export const useBuyTickets = () =>
  useMutation({ mutationFn: buyTickets, meta: { invalidates: [ticketQueries.all()], handlesErrors: true } });

/** Check an access code for a locked ticket type. The checkout shows the answer under the code box. */
export const useUnlockTicketType = () =>
  useMutation({ mutationFn: ({ eventId, typeId, code }: { eventId: string; typeId: string; code: string }) => unlockTicketType(eventId, typeId, code), meta: { handlesErrors: true } });
