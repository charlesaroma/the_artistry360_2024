/* Plan Card */
import { Check, Pencil, Trash2 } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatUGX } from "@/utils/formatCurrency";
import { INTERVALS } from "./planSchema";

// One plan as the Studio sees it: price, benefits, active members and its flags.
export default function PlanCard({ plan, subscribers, onEdit, onDelete }) {
  const interval = INTERVALS.find((i) => i.value === plan.interval)?.label ?? plan.interval;
  return (
    <article className={cn("relative flex flex-col rounded-2xl border p-6", plan.highlight ? "border-brand/50 bg-brand/5" : "border-border-default bg-surface-card/60", !plan.active && "opacity-60")}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-text-primary">{plan.name}</h3>
          <p className="text-xs text-text-muted">{interval} · {subscribers} active</p>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={onEdit} aria-label={`Edit ${plan.name}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
          <button type="button" onClick={onDelete} aria-label={`Delete ${plan.name}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
        </div>
      </div>
      <p className="mb-4 text-3xl font-bold tabular-nums text-text-primary">{formatUGX(plan.priceUGX)}</p>
      <ul className="flex flex-col gap-2 text-sm text-text-secondary">
        {plan.benefits.map((b) => (
          <li key={b} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{b}</li>
        ))}
      </ul>
      {/* Flags */}
      <div className="mt-4 flex gap-2 pt-2">
        {plan.highlight && <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-black">Recommended</span>}
        {!plan.active && <span className="rounded-full border border-white/10 px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-text-muted">Off sale</span>}
      </div>
    </article>
  );
}
