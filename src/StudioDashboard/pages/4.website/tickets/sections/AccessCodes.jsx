/* Access Codes */
// The codes that unlock a restricted ticket type: one per school or club, each
// good for a number of tickets. Hand them out yourself; buyers type one at
// checkout. The server counts the uses; the list shows used / allowed.
import { useState } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { Check, Copy, Plus, Trash2 } from "lucide-react";

import Field from "@/components/ui/Field";
import { newAccessCode } from "@/utils/tickets";

export default function AccessCodes({ i, register, control, errors }) {
  const codes = useFieldArray({ control, name: `types.${i}.accessCodes` });
  const typed = useWatch({ control, name: `types.${i}.accessCodes` });
  const [copied, setCopied] = useState(null);
  const e = errors.types?.[i]?.accessCodes;

  const copy = async (code, id) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(id);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      // The code is on screen: it can be selected by hand.
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-4">
      <p className="text-xs text-text-muted">
        Give each school or club its own code and how many tickets it covers. Only people with a code can buy this ticket type. Send the codes yourself: the website never lists them.
      </p>
      {codes.fields.length === 0 && (
        <p role="status" className="text-xs font-semibold text-warning">No codes yet: nobody can buy this ticket type until you add one.</p>
      )}
      {codes.fields.map((f, k) => (
        <div key={f.id} className="flex flex-col gap-3 rounded-lg border border-white/10 p-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,0.6fr)]">
            <Field label="Given to" input={register(`types.${i}.accessCodes.${k}.label`)} error={e?.[k]?.label?.message} placeholder="e.g. Namirembe High School" />
            <Field label="Code" input={register(`types.${i}.accessCodes.${k}.code`)} error={e?.[k]?.code?.message} className="font-mono uppercase" />
            <Field label="Tickets" type="number" inputMode="numeric" input={register(`types.${i}.accessCodes.${k}.maxUses`)} error={e?.[k]?.maxUses?.message} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-text-muted">{f.used ? `${f.used} used` : "Not used yet"}</span>
            <span className="flex gap-1">
              <button type="button" onClick={() => copy((typed?.[k]?.code ?? f.code).trim().toUpperCase(), f.id)} aria-label="Copy code" className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-brand">
                {copied === f.id ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => codes.remove(k)}
                disabled={Boolean(f.used)}
                title={f.used ? "Tickets were bought with this code: it cannot be removed" : undefined}
                aria-label="Remove code"
                className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </span>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => codes.append({ code: newAccessCode(), label: "", maxUses: 5, used: 0 })}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-light"
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Add a code
      </button>
    </div>
  );
}
