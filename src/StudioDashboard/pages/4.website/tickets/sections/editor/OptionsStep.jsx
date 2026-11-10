/* Ticket Editor › Options step */
// One ticket, several prices: each row is something a buyer can choose.
import { Lock, Plus } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import Button from "@/components/ui/Button";
import { eventTicketCodes } from "@/store/tanstackStore/queries/admin";
import { formatUGX } from "@/utils/formatCurrency";
import { isUnlimited } from "@/utils/tickets";
import { TYPE_PRESETS } from "../ticketSchema";
import OptionRow from "./OptionRow";

const BLANK = { name: "", priceUGX: 20000, seats: 50, perk: "", onSaleFrom: "", onSaleUntil: "", restricted: false, accessCodes: [] };

/** A copy to edit: same price, tickets, perk and sales window; not its sales count or its codes. */
const copyOf = (t = {}) => ({
  name: `${t.name ?? ""} (copy)`.trim().slice(0, 80),
  priceUGX: t.priceUGX ?? 20000,
  seats: t.seats ?? 50,
  perk: t.perk ?? "",
  onSaleFrom: t.onSaleFrom ?? "",
  onSaleUntil: t.onSaleUntil ?? "",
  restricted: Boolean(t.restricted),
  accessCodes: [],
});

export default function OptionsStep() {
  const { control, formState: { errors } } = useFormContext();
  const types = useFieldArray({ control, name: "types" });
  const watched = useWatch({ control, name: "types" }) ?? [];
  const noLimit = watched.some((t) => isUnlimited(t.seats));
  const total = watched.reduce((n, t) => n + (Number(t.seats) || 0), 0);
  const potential = watched.reduce((n, t) => n + (Number(t.seats) || 0) * (Number(t.priceUGX) || 0), 0);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-small text-text-muted">
        One ticket, several prices. Add an option for each kind of buyer (for example Winners, Club members, Everyone else). Buyers see them all together on one page and choose. You post the event once, not once per price.
      </p>

      <div className="flex flex-col gap-4">
        {types.fields.map((f, i) => (
          <OptionRow
            key={f.id}
            i={i}
            sold={f.sold ?? 0}
            canRemove={types.fields.length > 1}
            onRemove={() => types.remove(i)}
            onDuplicate={() => types.append(copyOf(watched[i]))}
          />
        ))}
      </div>
      {errors.types?.message && <p role="alert" className="text-xs font-semibold text-danger">{errors.types.message}</p>}

      <Button variant="ghost" onClick={() => types.append({ ...BLANK })} className="w-full border-dashed">
        <Plus className="h-4 w-4" aria-hidden="true" /> Add another option
      </Button>
      <details>
        <summary className="min-h-11 w-fit cursor-pointer list-none text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">Or start from a common one</summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPE_PRESETS.map((p) => (
            <Button key={p.label} variant="ghost" onClick={() => types.append({ ...BLANK, ...p.type })}><Plus className="h-4 w-4" aria-hidden="true" /> {p.label}</Button>
          ))}
        </div>
      </details>

      {!eventTicketCodes && (
        <p role="note" className="flex items-start gap-2 rounded-xl border border-dashed border-white/15 p-3 text-xs text-text-muted">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Options only some people can buy (winners, members) need access codes, which are not switched on yet. Until then every option is open to everyone.</span>
        </p>
      )}

      <dl className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 py-3">
        <div className="pr-4"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">Total tickets</dt><dd className="font-mono text-lg font-bold text-text-primary">{noLimit ? "No limit" : total.toLocaleString("en-UG")}</dd></div>
        <div className="pl-4"><dt className="text-xs font-bold uppercase tracking-widest text-text-muted">If everything sells</dt><dd className="font-mono text-lg font-bold text-text-primary">{noLimit ? "—" : formatUGX(potential)}</dd></div>
      </dl>
      <p className="text-xs text-text-muted">An early-bird option: give it a small number of tickets and a later-opening option below it. When the early bird sells out or its window closes, only the next one can be bought. Totals are before PesaPal charges.</p>
    </div>
  );
}
