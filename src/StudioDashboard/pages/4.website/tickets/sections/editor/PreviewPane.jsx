/* Ticket Editor › live preview */
// The ticket as buyers will see it, updating as you type: the ticket page (the same
// TicketOverview and options list the real page and the Studio preview use) or its
// card on the Tickets list. Nothing here is saved or clickable.
import { useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import TicketCard from "@/components/tickets/TicketCard";
import TicketOptionsList from "@/components/tickets/TicketOptionsList";
import TicketOverview from "@/components/tickets/TicketOverview";
import { eventTicketCodes } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { ticketWhen } from "@/utils/tickets";
import { previewEvent } from "../previewEvent";

const TABS = [
  { id: "page", label: "Ticket page" },
  { id: "card", label: "List card" },
];

export default function PreviewPane() {
  const { control } = useFormContext();
  const values = useWatch({ control });
  const [tab, setTab] = useState("page");
  const event = useMemo(() => previewEvent(values, { codesOn: eventTicketCodes }), [values]);

  const options = event.types.map((t) => ({
    id: t.id,
    name: t.name,
    priceUGX: t.priceUGX,
    perk: t.perk,
    locked: t.locked,
    extra: t.unlimited ? "No limit" : `${t.seats} tickets`,
    note: t.window === "upcoming" ? `Opens ${ticketWhen(t.onSaleFrom)}` : t.window === "ended" ? "Sales ended" : null,
  }));

  return (
    <section aria-label="Live preview" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-text-secondary">What buyers will see</h3>
        <div role="tablist" aria-label="Preview of" className="flex gap-1 rounded-full border border-white/10 p-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn("min-h-8 cursor-pointer rounded-full px-3 text-xs font-bold transition-colors", tab === t.id ? "bg-brand text-black" : "text-text-muted hover:text-text-primary")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[68dvh] overflow-y-auto rounded-2xl border border-white/10 bg-surface-primary/40 p-4">
        {tab === "page" ? (
          <div className="flex flex-col gap-6">
            <TicketOverview event={event} compact />
            <section aria-label="Ticket options" className="rounded-2xl border border-white/10 bg-surface-card p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-text-secondary">Choose tickets</h4>
              <TicketOptionsList options={options} />
            </section>
          </div>
        ) : (
          // The real card is a link: here it only shows.
          <div onClickCapture={(e) => e.preventDefault()} className="pointer-events-none">
            <TicketCard event={event} />
          </div>
        )}
      </div>
    </section>
  );
}
