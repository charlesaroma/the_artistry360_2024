/* Ticket Type Row */
// One kind of ticket: name, price and seats up front; the perk and the sales
// window one click away. Any event can use it: tiers, groups, concessions, free.
import { ChevronDown, Trash2 } from "lucide-react";
import { Controller, useWatch } from "react-hook-form";

import Field from "@/components/ui/Field";
import { eventTicketCodes } from "@/store/tanstackStore/queries/admin";
import { isUnlimited, NO_LIMIT } from "@/utils/tickets";
import AccessCodes from "./AccessCodes";

export default function TypeRow({ i, field, register, control, errors, onRemove, canRemove }) {
  const price = useWatch({ control, name: `types.${i}.priceUGX` });
  const from = useWatch({ control, name: `types.${i}.onSaleFrom` });
  const until = useWatch({ control, name: `types.${i}.onSaleUntil` });
  const hasWindow = Boolean(from || until);
  const restricted = useWatch({ control, name: `types.${i}.restricted` });
  const e = errors.types?.[i];

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
        <Field label="Name" input={register(`types.${i}.name`)} error={e?.name?.message} placeholder="e.g. General admission" />
        <Field label="Price (UGX)" type="number" inputMode="numeric" step={500} input={register(`types.${i}.priceUGX`)} error={e?.priceUGX?.message} hint={Number(price) === 0 ? "Free: no payment is taken." : undefined} />
        {/* How many can be sold. "No limit" for an event with no cap (an open day, a fundraiser): it never sells out. */}
        <Controller
          name={`types.${i}.seats`}
          control={control}
          render={({ field: f }) => {
            const open = isUnlimited(f.value);
            return (
              <div className="flex flex-col gap-1">
                <Field
                  label="Tickets available"
                  type="number"
                  inputMode="numeric"
                  input={{ name: f.name, ref: f.ref, onBlur: f.onBlur, value: open ? "" : f.value, onChange: f.onChange, disabled: open, placeholder: open ? "No limit" : undefined }}
                  error={e?.seats?.message}
                  hint={field.sold ? `${field.sold} sold` : undefined}
                />
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-small text-text-secondary">
                  <input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" checked={open} onChange={(ev) => f.onChange(ev.target.checked ? NO_LIMIT : 50)} /> No limit
                </label>
              </div>
            );
          }}
        />
      </div>

      {eventTicketCodes && (
        <div className="flex flex-col gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-small text-text-secondary">
            <input type="checkbox" className="h-4 w-4 cursor-pointer accent-brand" {...register(`types.${i}.restricted`)} /> Restricted: only people with a code can buy this
          </label>
          {restricted && <AccessCodes i={i} register={register} control={control} errors={errors} />}
        </div>
      )}

      <details className="group" open={Boolean(field.perk || hasWindow)}>
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-brand">
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" /> Perk and sales window
        </summary>
        <div className="mt-3 flex flex-col gap-4">
          <Field label="What it includes (optional)" input={register(`types.${i}.perk`)} error={e?.perk?.message} placeholder="e.g. Priority seating, a programme, a drink" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="On sale from" type="datetime-local" input={register(`types.${i}.onSaleFrom`)} error={e?.onSaleFrom?.message} />
            <Field label="On sale until" type="datetime-local" input={register(`types.${i}.onSaleUntil`)} error={e?.onSaleUntil?.message} />
          </div>
          <p className="text-xs text-text-muted">Leave both empty to sell it whenever the event is on sale. Use them for an early-bird or a late release.</p>
        </div>
      </details>

      <button
        type="button"
        onClick={onRemove}
        disabled={!canRemove || Boolean(field.sold)}
        title={field.sold ? "Tickets were sold: this type cannot be removed" : undefined}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove type
      </button>
    </div>
  );
}
