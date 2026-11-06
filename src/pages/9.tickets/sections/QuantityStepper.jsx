/* Quantity Stepper */
import { Minus, Plus } from "lucide-react";

/** How many of a ticket type: minus, the number, plus. `onStep(±1)` lets the parent apply it to the latest count, so quick taps never lose one. */
export default function QuantityStepper({ label, value, max, onStep }) {
  const btn = "grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/15 text-text-primary transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-30";
  return (
    <div className="flex items-center gap-1" role="group" aria-label={`${label} quantity`}>
      <button type="button" className={btn} onClick={() => onStep(-1)} disabled={value <= 0} aria-label={`Fewer ${label} tickets`}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="w-9 text-center font-mono text-lg tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={btn} onClick={() => onStep(1)} disabled={value >= max} aria-label={`More ${label} tickets`}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
