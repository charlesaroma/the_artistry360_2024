/* Studio Ticket Queries */
import { queryOptions, useMutation } from "@tanstack/react-query";

import { checkInTicket, createTicketEvent, deleteTicketEvent, issueTickets, getGuestList, listStudioTicketEvents, listTicketSales, resendTickets, syncCheckIns, updateTicketEvent, voidTicket } from "../../services/tickets/ticketsApi";
import type { IssueTicketsInput, TicketEvent } from "../../services/types";
import type { NewRow } from "../../services/store/collectionStore";
import type { Id } from "../../services/api/types";
import { adminRoot } from "../keys";
import { ticketQueries } from "../site/tickets";
import { collectionQueries, type CollectionResource } from "./collection";

/** Ticket types can be restricted with access codes (demo mode, or the API enforces them). */
export { eventTicketCodes, ticketAgreeQuestions, ticketEndsAt } from "../../services/api/config";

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

/** Complimentary tickets: the sales list, the event's sold counts and the public seats-left refresh. */
export const useIssueTickets = (eventId: Id) =>
  useMutation({
    mutationFn: (input: IssueTicketsInput) => issueTickets(eventId, input),
    meta: { handlesErrors: true, invalidates: [[...adminRoot, "tickets"], [...ticketQueries.all()]] },
  });

/** Void a ticket: it fails check-in and the seat is free again. */
export const useVoidTicket = () =>
  useMutation({ mutationFn: voidTicket, meta: { handlesErrors: true, invalidates: [[...adminRoot, "tickets"], [...ticketQueries.all()]] } });

/** Email a ticket's order again, optionally to a corrected address; the toast says where it went, errors show in the dialog. */
export const useResendTickets = () =>
  useMutation({
    mutationFn: ({ code, to }: { code: string; to?: string }) => resendTickets(code, to),
    meta: { handlesErrors: true, invalidates: [[...adminRoot, "tickets"], [...ticketQueries.all()]], success: (r) => {
        const { sent, to } = r as { sent: number; to: string };
        return `Sent ${sent} ticket${sent === 1 ? "" : "s"} to ${to}.`;
      } },
  });

/** The offline guest list for one event (the door downloads it before the doors open). */
export const useDownloadGuestList = () => useMutation({ mutationFn: getGuestList, meta: { handlesErrors: true } });

/** Replays offline check-ins; the sold/used counts refresh after. */
export const useSyncCheckIns = () =>
  useMutation({
    mutationFn: ({ eventId, checkIns }: { eventId: Id; checkIns: Parameters<typeof syncCheckIns>[1] }) => syncCheckIns(eventId, checkIns),
    meta: { handlesErrors: true, invalidates: [[...adminRoot, "tickets"]] },
  });
