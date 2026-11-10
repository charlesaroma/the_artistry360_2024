/* Wizard Stepper */
import { Check } from "lucide-react";

import { cn } from "@/utils/cn";

/**
 * The numbered steps at the top of a step-by-step pop-up (the film upload, the ticket editor). `canJump` is
 * true/false for every step, or a function of the step's index when only some can be reopened.
 */
export default function WizardStepper({ steps, current, onJump, canJump, label = "Steps" }) {
  return (
    <ol className="mb-6 flex items-center gap-1.5 overflow-x-auto pb-1 sm:mb-8 sm:gap-2" aria-label={label}>
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        const clickable = (typeof canJump === "function" ? canJump(i) : Boolean(canJump)) && i !== current;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onJump(i)}
              aria-current={active ? "step" : undefined}
              aria-label={label}
              className={cn(
                "flex min-h-9 items-center gap-2 rounded-full border px-2 text-xs font-bold transition-colors sm:px-3",
                active && "border-brand bg-brand/10 text-brand",
                done && !active && "border-success/30 text-success",
                !active && !done && "border-white/10 text-text-muted",
                clickable ? "cursor-pointer hover:border-white/30" : "cursor-default",
              )}
            >
              <span className={cn("grid h-5 w-5 place-items-center rounded-full text-xs", active ? "bg-brand text-black" : done ? "bg-success/20" : "bg-white/5")}>
                {done ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}
              </span>
              {/* Phones: only the current step keeps its name, so all five fit. */}
              <span className={cn(!active && "hidden sm:inline")}>{label}</span>
            </button>
            {/* Connector line between steps. */}
            {i < steps.length - 1 && <span className="h-px w-2 bg-white/10 sm:w-4" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
