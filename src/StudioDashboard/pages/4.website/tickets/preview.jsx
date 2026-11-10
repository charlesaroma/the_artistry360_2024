/* Studio Ticket Preview */
// /studio/tickets/:id/preview: the ticket's page as buyers read it (the same
// TicketOverview), drafts included, without leaving the Studio. The public page
// only serves tickets that are on sale. Buying is off here: the panel lists the
// ticket types instead.
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";

import PageLoader from "@/components/ui/PageLoader";
import TicketOptionsList from "@/components/tickets/TicketOptionsList";
import TicketOverview from "@/components/tickets/TicketOverview";
import { TICKET_MANAGERS } from "@/StudioDashboard/lib/roles";
import { useAuth } from "@/store/context/AuthContext";
import { eventTicketCodes, ticketEventsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { isUnlimited, ticketWhen, typeWindow } from "@/utils/tickets";

const STATE = {
  "On sale": { live: true, text: "Live on the website" },
  Closed: { live: true, text: "Visible on the website, sales closed" },
  Draft: { live: false, text: "Draft: not on the website yet" },
};

/** What the public page reads: the Studio's options as buyers see them (on sale, sold out, behind a code). */
const asPublic = (e) => ({
  ...e,
  types: e.types.map((t) => ({ ...t, window: typeWindow(t), soldOut: !isUnlimited(t.seats) && (t.sold ?? 0) >= t.seats, locked: eventTicketCodes && Boolean(t.restricted) })),
});

export default function StudioTicketPreview() {
  const { id } = useParams();
  const { admin } = useAuth();
  const tickets = useCollection(ticketEventsResource);
  if (tickets.isLoading) return <PageLoader className="min-h-[60vh]" />;
  const event = tickets.items.find((t) => t.id === id);
  const state = event ? STATE[event.status] : null;
  const options = (event?.types ?? []).map((t) => {
    const window = typeWindow(t);
    return {
      id: t.id,
      name: t.name,
      priceUGX: t.priceUGX,
      perk: t.perk,
      locked: eventTicketCodes && Boolean(t.restricted),
      extra: isUnlimited(t.seats) ? `${t.sold ?? 0} sold · no limit` : `${t.sold ?? 0} of ${t.seats} sold`,
      note: window === "upcoming" ? `Opens ${ticketWhen(t.onSaleFrom)}` : window === "ended" ? "Sales ended" : null,
    };
  });

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Preview Bar: back, whether it is live, and Edit or Open live page. */}
      <div className="sticky top-16 z-20 -mx-4 mb-8 flex flex-wrap items-center gap-3 border-b border-border-subtle bg-surface-primary/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <Link to="/studio/tickets" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Tickets
        </Link>
        {event && (
          <>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest ${state.live ? "border-success/30 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning"}`}>
              {state.text}
            </span>
            <span className="ml-auto flex gap-2">
              {TICKET_MANAGERS.includes(admin.role) && (
                <Link to={`/studio/tickets?edit=${event.id}`} className="btn btn-ghost min-h-11 px-4">
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                </Link>
              )}
              {event.status === "On sale" && (
                <a href={`/tickets/${event.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary min-h-11 px-4">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open live page
                </a>
              )}
            </span>
          </>
        )}
      </div>

      {event ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <TicketOverview event={asPublic(event)} />

          {/* Where the buying panel sits on the website: here, what it will offer. */}
          <section aria-labelledby="types-title" className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-surface-card p-5 sm:p-6 lg:sticky lg:top-40">
            <h2 id="types-title" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Ticket types buyers will see</h2>
            <TicketOptionsList options={options} />
            <p role="note" className="rounded-xl border border-dashed border-white/15 p-3 text-center text-caption text-text-muted">
              Preview: buying is off here. On the website this is where people choose tickets, enter their details and pay.
            </p>
          </section>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-border-default p-10 text-center text-sm text-text-muted">This ticket no longer exists.</p>
      )}
    </div>
  );
}
