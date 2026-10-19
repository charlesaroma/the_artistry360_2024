/* Wizard Stepper */
import { Check } from "lucide-react";

import { cn } from "@/utils/cn";

export default function WizardStepper({ steps, current, onJump, canJump }) {
  return (
    <ol className="mb-8 flex items-center gap-2 overflow-x-auto pb-1" aria-label="Upload steps">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        // Once the upload has a title to attach to, any later step can be reopened. The Video step can't: the file is already sent.
        const clickable = canJump && i > 0 && i !== current;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onJump(i)}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-bold transition-colors",
                active && "border-brand bg-brand/10 text-brand",
                done && !active && "border-success/30 text-success",
                !active && !done && "border-white/10 text-text-muted",
                clickable ? "cursor-pointer hover:border-white/30" : "cursor-default",
              )}
            >
              <span className={cn("grid h-5 w-5 place-items-center rounded-full text-xs", active ? "bg-brand text-black" : done ? "bg-success/20" : "bg-white/5")}>
                {done ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}
              </span>
              {label}
            </button>
            {/* Connector line between steps. */}
            {i < steps.length - 1 && <span className="h-px w-4 bg-white/10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
