/* Premiere Fields */
// Optional, for a pay-per-view film: when it premieres and where to buy a
// ticket. The streaming site announces "Premiering on <date>" with a "Buy a
// ticket" link and "Watch now" (pay the fee and watch early). The fee itself
// is the box above; nothing here changes the price.
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { RENTAL_HOURS, localTimeZone } from "@/utils/streaming";

export default function PremiereFields() {
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const premiereAt = watch("access.premiereAt");
  const e = errors.access ?? {};

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 p-4">
      <p className="text-xs leading-relaxed text-text-secondary">
        Announce a premiere (optional). Viewers can already watch before the date by paying the fee, for {RENTAL_HOURS} hours. The trailer is free.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <Field
          label="Premiere date and time"
          type="datetime-local"
          input={register("access.premiereAt")}
          error={e.premiereAt?.message}
          hint={`Your time zone: ${localTimeZone()}.`}
          className="max-w-xs"
        />
        {premiereAt && (
          <button type="button" onClick={() => setValue("access.premiereAt", "", { shouldDirty: true })} className="mb-6 min-h-11 cursor-pointer px-2 text-xs font-bold uppercase tracking-widest text-text-muted hover:text-brand">
            Remove date
          </button>
        )}
      </div>
      <Field
        label="Ticket link"
        type="url"
        input={register("access.ticketUrl")}
        error={e.ticketUrl?.message}
        placeholder="https://"
        hint="Where “Buy a ticket” goes (an outside page). Leave empty for no ticket button."
      />
    </div>
  );
}
