/* Ticket Link Field */
// For Event posts: which ticket do visitors buy for it? Shown for every Event, open, because "no ticket yet" is
// a normal state to see. Two ways it works:
//  - the server holds the link (`eventTicketLink`): choose a ticket from a list and it is saved on the post;
//  - until then, a ticket is linked by itself when it has the same title on a day of the event. Choosing an
//    existing ticket then renames it and moves it to the event, so they match.
// Most posts are information only; for those nothing here asks for anything.
import { useState } from "react";
import { Plus, Ticket } from "lucide-react";

import Select from "@/components/dashboard/Select";
import Button from "@/components/ui/Button";
import { eventTicketLink, newsResource, ticketEventsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { matchTicketForEvent } from "@/utils/tickets";

const localDay = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const STATUS_NOTE = {
  Draft: "It is still a Draft, so visitors do not see the button. Set it On sale in Tickets.",
  Closed: "Sales are closed, so visitors see \"Ticket sales are closed\".",
};

/** Only for Event articles. */
export default function TicketLinkField({ formData, setFormData, onCreateTicket, onMatchTicket }) {
  const tickets = useCollection(ticketEventsResource);
  const articles = useCollection(newsResource);
  const [pick, setPick] = useState("");
  const [linking, setLinking] = useState(false);
  if (formData.category !== "Event") return null;

  const none = tickets.items.length === 0;
  const createButton = (
    <Button variant="ghost" onClick={onCreateTicket} className="btn-sm w-fit">
      <Plus className="h-4 w-4" aria-hidden="true" /> Create a ticket for this event
    </Button>
  );
  const frame = (children) => (
    <section className="flex flex-col gap-3 rounded-xl border border-border-subtle px-4 py-4" aria-label="Tickets for this event">
      <h4 className="flex items-center gap-2 text-sm font-bold text-text-primary"><Ticket className="h-4 w-4 text-brand" aria-hidden="true" /> Tickets (optional)</h4>
      {children}
    </section>
  );

  // The server holds the link: pick the ticket; it is saved on the post.
  if (eventTicketLink) {
    const linked = tickets.items.find((t) => t.id === formData.ticketEventId);
    // A ticket belongs to one article: say when choosing one moves it from another.
    const takenBy = (ticketId) => articles.items.find((a) => a.ticketEventId === ticketId && a.id !== formData.id);
    const ticketDay = linked?.startsAt ? localDay(linked.startsAt) : "";
    const dateDiffers = Boolean(ticketDay && formData.date && ticketDay !== formData.date);
    return frame(
      <>
        <p className="text-xs text-text-muted">For events people buy tickets for. Leave it on "No tickets" for news and information.</p>
        {none ? (
          <p className="rounded-lg bg-white/5 px-3 py-2 text-xs text-text-secondary">No tickets yet. Create one for this event.</p>
        ) : (
          <Select
            aria-label="Ticket for this event"
            value={formData.ticketEventId ?? ""}
            onChange={(e) => setFormData((p) => ({ ...p, ticketEventId: e.target.value || null }))}
          >
            <option value="">No tickets (information only)</option>
            {tickets.items.map((t) => {
              const other = takenBy(t.id);
              return (
                <option key={t.id} value={t.id}>
                  {t.title} · {t.status}{other ? ` · now on "${other.title}", will move here` : ""}
                </option>
              );
            })}
          </Select>
        )}
        {linked && STATUS_NOTE[linked.status] && <p className="text-xs font-semibold text-warning">{STATUS_NOTE[linked.status]}</p>}
        {dateDiffers && (
          <p className="text-xs font-semibold text-warning">
            The ticket is on {ticketDay} but this article says {formData.date}. Visitors see the ticket's date at checkout.
          </p>
        )}
        {createButton}
      </>,
    );
  }

  // Linked by title and day.
  const matched = matchTicketForEvent(formData, tickets.items, { drafts: true });
  const others = tickets.items.filter((t) => t.id !== matched?.id);
  const chosen = others.find((t) => t.id === pick);
  const link = async () => {
    if (!chosen || linking) return;
    setLinking(true);
    try {
      await onMatchTicket(chosen);
      setPick("");
    } finally {
      setLinking(false);
    }
  };

  return frame(
    <>
      {matched ? (
        <div className="flex flex-col gap-1 rounded-lg border border-success/20 bg-success-muted px-3 py-2 text-xs">
          <p className="font-semibold text-success">Linked: {matched.title} · {matched.status}</p>
          <p className="text-text-secondary">Visitors get a Get tickets button on this event while it is on sale.</p>
          {STATUS_NOTE[matched.status] && <p className="font-semibold text-warning">{STATUS_NOTE[matched.status]}</p>}
        </div>
      ) : (
        <p className="rounded-lg bg-white/5 px-3 py-2 text-xs text-text-secondary">
          {none ? "No tickets yet. Create one for this event." : "No ticket linked yet."} A ticket links by itself when it has the same title and day as this event.
          {!formData.date && " Set the date above first."}
        </p>
      )}

      {!matched && !none && (
        <div className="flex flex-col gap-2">
          <Select aria-label="Use an existing ticket" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Use an existing ticket…</option>
            {others.map((t) => (
              <option key={t.id} value={t.id}>{t.title} · {t.startsAt ? localDay(t.startsAt) : "no date"} · {t.status}</option>
            ))}
          </Select>
          {chosen && (
            <div className="flex flex-col gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-text-secondary">
              <p>This renames the ticket to "{formData.title || "this event's title"}" and moves it to {formData.date || "this event's date"}, so the two match.</p>
              <Button onClick={link} loading={linking} disabled={!formData.title.trim() || !formData.date} className="btn-sm w-fit">Link this ticket</Button>
            </div>
          )}
        </div>
      )}
      {!matched && createButton}
    </>,
  );
}
