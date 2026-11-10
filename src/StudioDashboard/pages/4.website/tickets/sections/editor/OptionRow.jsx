/* Ticket Editor › one ticket option */
// One price a buyer can choose, on a few short lines: name, price and how many; who can
// buy it; what it includes. The sales window is one click away.
import { ChevronDown, Copy, Lock, Trash2 } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";

import Field from "@/components/ui/Field";
import { eventTicketCodes } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { isUnlimited, NO_LIMIT } from "@/utils/tickets";

const WHO = [
  { value: false, label: "Anyone" },
  { value: true, label: "Only with a code" },
];

export default function OptionRow({ i, sold = 0, canRemove, onRemove, onDuplicate }) {
  const { register, control, formState: { errors } } = useFormContext();
  const e = errors.types?.[i];
  const restricted = useWatch({ control, name: `types.${i}.restricted` });
  const codeCount = (useWatch({ control, name: `types.${i}.accessCodes` }) ?? []).length;
  const price = useWatch({ control, name: `types.${i}.priceUGX` });
  const from = useWatch({ control, name: `types.${i}.onSaleFrom` });
  const until = useWatch({ control, name: `types.${i}.onSaleUntil` });
  const hasWindow = Boolean(from || until);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted">
          Option {i + 1}
          {eventTicketCodes && restricted && (
            <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-brand">
              <Lock className="h-3 w-3" aria-hidden="true" /> Needs a code · {codeCount} {codeCount === 1 ? "code" : "codes"}
            </span>
          )}
        </span>
        <span className="flex gap-1">
          <button type="button" onClick={onDuplicate} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
            <Copy className="h-4 w-4" aria-hidden="true" /> Duplicate
          </button>
          <button
            type="button"
            onClick={onRemove}
            disabled={!canRemove || sold > 0}
            title={sold > 0 ? "Tickets were sold: this option cannot be removed" : undefined}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
          </button>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,9.5rem)_minmax(0,9.5rem)]">
        <Field label="Name" input={register(`types.${i}.name`)} error={e?.name?.message} placeholder="e.g. School club members" />
        <Field label="Price (UGX)" type="number" inputMode="numeric" step={500} input={register(`types.${i}.priceUGX`)} error={e?.priceUGX?.message} hint={Number(price) === 0 ? "Free: no payment is taken." : undefined} />
        {/* How many can be sold. "No limit" for an event with no cap: it never sells out. */}
        <Controller
          name={`types.${i}.seats`}
          control={control}
          render={({ field: f }) => {
            const open = isUnlimited(f.value);
            return (
              <div className="flex flex-col gap-1">
                <Field
                  label="Tickets"
                  type="number"
                  inputMode="numeric"
                  input={{ name: f.name, ref: f.ref, onBlur: f.onBlur, value: open ? "" : f.value, onChange: f.onChange, disabled: open, placeholder: open ? "No limit" : undefined }}
                  error={e?.seats?.message}
                  hint={sold ? `${sold} sold` : undefined}
                />
                <label className="flex min-h-9 cursor-pointer items-center gap-2 text-small text-text-secondary">
                  <input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" checked={open} onChange={(ev) => f.onChange(ev.target.checked ? NO_LIMIT : 50)} /> No limit
                </label>
              </div>
            );
          }}
        />
      </div>

      {eventTicketCodes && (
        <Controller
          name={`types.${i}.restricted`}
          control={control}
          render={({ field: f }) => (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Who can buy this</legend>
              <div role="radiogroup" aria-label={`Who can buy option ${i + 1}`} className="flex flex-wrap gap-2">
                {WHO.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    role="radio"
                    aria-checked={Boolean(f.value) === o.value}
                    onClick={() => f.onChange(o.value)}
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-bold uppercase tracking-widest transition-colors",
                      Boolean(f.value) === o.value ? "border-brand bg-brand/10 text-brand" : "border-white/10 text-text-secondary hover:border-white/30",
                    )}
                  >
                    {o.value && <Lock className="h-3.5 w-3.5" aria-hidden="true" />} {o.label}
                  </button>
                ))}
              </div>
              {f.value && <p className="text-xs text-text-muted">Buyers must enter an access code you give them. Create the codes in the Access codes step.</p>}
            </fieldset>
          )}
        />
      )}

      <Field label="What it includes (optional)" input={register(`types.${i}.perk`)} error={e?.perk?.message} placeholder="e.g. Camp access, meals, transport and accommodation" />

      <details className="group" open={hasWindow}>
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" /> Sales window (optional)
        </summary>
        <div className="mt-3 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="On sale from" type="datetime-local" input={register(`types.${i}.onSaleFrom`)} error={e?.onSaleFrom?.message} />
            <Field label="On sale until" type="datetime-local" input={register(`types.${i}.onSaleUntil`)} error={e?.onSaleUntil?.message} />
          </div>
          <p className="text-xs text-text-muted">Leave both empty to sell it whenever the event is on sale. Use them for an early-bird or a late release.</p>
        </div>
      </details>
    </div>
  );
}
