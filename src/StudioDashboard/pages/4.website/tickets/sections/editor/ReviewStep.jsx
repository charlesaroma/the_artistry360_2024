/* Ticket Editor › Review and publish step */
// A last look before saving: what is missing, each option in a line, and whether the event is live.
import { Check, CircleAlert, Lock } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { eventTicketCodes } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { isUnlimited, priceLabel, ticketWhenRange } from "@/utils/tickets";
import { optionsWithoutCodes } from "../codesModel";
import { safeIso } from "../previewEvent";

const STATUSES = [
  { value: "Draft", label: "Draft", hint: "Only you can see it, here in the Studio." },
  { value: "On sale", label: "On sale", hint: "Live on the Tickets page; people can buy." },
  { value: "Closed", label: "Closed", hint: "Still visible, but sales are off." },
];

function Line({ ok, warn, children, onFix }) {
  const Icon = ok ? Check : CircleAlert;
  return (
    <li className="flex items-start gap-3 text-small">
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", ok ? "text-success" : warn ? "text-warning" : "text-danger")} aria-hidden="true" />
      <span className="min-w-0 flex-1 text-text-secondary">{children}</span>
      {!ok && onFix && <button type="button" onClick={onFix} className="cursor-pointer text-xs font-bold uppercase tracking-widest text-brand hover:text-brand-light">Fix</button>}
    </li>
  );
}

export default function ReviewStep({ onGo }) {
  const { control, register } = useFormContext();
  const v = useWatch({ control });
  const types = v.types ?? [];
  const status = v.status;
  const noLimit = types.some((t) => isUnlimited(t.seats));
  const potential = types.reduce((n, t) => n + (Number(t.seats) || 0) * (Number(t.priceUGX) || 0), 0);
  const without = eventTicketCodes ? optionsWithoutCodes(types) : [];
  const when = ticketWhenRange(safeIso(v.startsAt), safeIso(v.endsAt));

  return (
    <div className="flex flex-col gap-8">
      <ul className="flex flex-col gap-3" aria-label="Checklist">
        <Line ok={Boolean(v.title?.trim())} onFix={() => onGo("basics")}>{v.title?.trim() ? "Title" : "Add a title"}</Line>
        <Line ok={Boolean(v.description?.trim())} onFix={() => onGo("basics")}>{v.description?.trim() ? "About the event" : "Say what the ticket is for"}</Line>
        <Line ok={Boolean(v.image)} onFix={() => onGo("basics")}>{v.image ? "Poster" : "Add a poster"}</Line>
        <Line ok warn>{when || "No date set (optional)"}{v.venue ? ` · ${v.venue}` : ""}</Line>
        <Line ok={types.length > 0 && types.every((t) => t.name?.trim())} onFix={() => onGo("options")}>
          {types.length} ticket option{types.length === 1 ? "" : "s"}
        </Line>
        {without.length > 0 && (
          <Line ok={false} warn onFix={() => onGo("codes")}>No codes yet for {without.join(", ")}: nobody can buy {without.length === 1 ? "it" : "them"}.</Line>
        )}
      </ul>

      <section aria-labelledby="review-options" className="flex flex-col gap-3">
        <h3 id="review-options" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Options buyers will see</h3>
        <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 px-4">
          {types.map((t, i) => (
            <li key={t.id ?? i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
              <span className="flex min-w-0 items-center gap-2 text-body font-semibold text-text-primary">
                {eventTicketCodes && t.restricted && <Lock className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-label="Needs an access code" />}
                {t.name?.trim() || `Option ${i + 1}`}
              </span>
              <span className="font-mono text-small text-text-secondary">
                {priceLabel(Number(t.priceUGX) || 0, formatUGX)} · {isUnlimited(t.seats) ? "no limit" : `${Number(t.seats) || 0} tickets`}
                {eventTicketCodes && t.restricted ? " · code only" : ""}
              </span>
            </li>
          ))}
        </ul>
        {!noLimit && <p className="text-xs text-text-muted">If everything sells: <strong className="font-mono text-text-secondary">{formatUGX(potential)}</strong> before PesaPal charges.</p>}
      </section>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Status</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {STATUSES.map((o) => (
            <label key={o.value} className={cn("flex min-h-11 cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand", status === o.value ? "border-brand bg-brand/10" : "border-white/10 hover:border-white/30")}>
              <input type="radio" value={o.value} className="sr-only" {...register("status")} />
              <span className="text-sm font-bold text-text-primary">{o.label}</span>
              <span className="text-xs text-text-muted">{o.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
