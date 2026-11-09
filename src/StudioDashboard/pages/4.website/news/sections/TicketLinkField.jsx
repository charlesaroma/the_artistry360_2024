/* Ticket Link Field */
// Optional. Attach the ticket people buy for this event. Most articles are
// information only and never need one: "No tickets" is a complete answer, and
// nothing here warns or blocks saving when it is left that way.
import { Plus } from "lucide-react";

import Select from "@/components/dashboard/Select";
import Button from "@/components/ui/Button";
import { eventTicketLink, newsResource, ticketEventsResource, useCollection } from "@/store/tanstackStore/queries/admin";

const localDay = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Only for Event articles, and only when the server (or demo mode) has the link. */
export default function TicketLinkField({ formData, setFormData, onCreateTicket }) {
  const tickets = useCollection(ticketEventsResource);
  const articles = useCollection(newsResource);
  if (!eventTicketLink || formData.category !== "Event") return null;

  const linked = tickets.items.find((t) => t.id === formData.ticketEventId);
  // A ticket belongs to one article: say when choosing one moves it from another.
  const takenBy = (ticketId) => articles.items.find((a) => a.ticketEventId === ticketId && a.id !== formData.id);
  const ticketDay = linked?.startsAt ? localDay(linked.startsAt) : "";
  const dateDiffers = Boolean(ticketDay && formData.date && ticketDay !== formData.date);

  return (
    <details className="rounded-xl border border-border-subtle" open={Boolean(formData.ticketEventId)}>
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-text-secondary">
        Tickets (optional){linked ? `: ${linked.title}` : ""}
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4">
        <p className="text-xs text-text-muted">For events people buy tickets for. Leave it on "No tickets" for news and information.</p>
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
        {dateDiffers && (
          <p className="text-xs font-semibold text-warning">
            The ticket is on {ticketDay} but this article says {formData.date}. Visitors see the ticket's date at checkout.
          </p>
        )}
        <Button variant="ghost" onClick={onCreateTicket} className="btn-sm w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" /> Create a ticket for this event
        </Button>
      </div>
    </details>
  );
}
