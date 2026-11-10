/* Ticket Options List */
// The ticket options of one ticket as buyers meet them: name, price, what it
// includes, whether it needs an access code. Shared by the Studio's preview page
// and the editor's live preview, so both show the same thing.
import { Lock } from "lucide-react";

import { formatUGX } from "@/utils/formatCurrency";
import { priceLabel } from "@/utils/tickets";

/**
 * `options`: [{ id, name, priceUGX, perk?, locked?, note?, extra? }]. `note` is a short state ("Opens 6 Dec",
 * "Sales ended"); `extra` is any other small line (the Studio's "0 of 120 sold").
 */
export default function TicketOptionsList({ options }) {
  return (
    <ul className="flex flex-col divide-y divide-white/5">
      {options.map((o) => (
        <li key={o.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-body font-semibold text-text-primary">
              {o.locked && <Lock className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-label="Needs an access code" />}
              <span className="min-w-0 break-words">{o.name}</span>
            </span>
            <span className="shrink-0 font-mono text-small text-text-secondary">{priceLabel(o.priceUGX, formatUGX)}</span>
          </div>
          {o.perk && <p className="text-small text-text-secondary">{o.perk}</p>}
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-text-muted">
            {o.extra && <span>{o.extra}</span>}
            {o.note && <span className="font-bold uppercase tracking-widest">{o.note}</span>}
            {o.locked && <span className="font-bold uppercase tracking-widest">Needs an access code</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}
