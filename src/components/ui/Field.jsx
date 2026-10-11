/* Form Field */
import { useId } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";

/**
 * Label, control and error in one place, wired for screen readers. Pass a
 * react-hook-form `register(...)` result as `input`, `options` for a select
 * (`groups` for one with headed sections), or a custom control as children;
 * a custom control gets the label's id through `children(id)`.
 */
export default function Field({ label, error, hint, as, options, groups, input, className, children, ...rest }) {
  const id = useId();
  const Control = as ?? (options || groups ? "select" : "input");
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-widest text-text-secondary">
        {label}
      </label>
      {typeof children === "function" ? children(id) : children ?? (
        Control === "select" ? (
          <div className="relative">
            <Control
              id={id}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={describedBy}
              className={cn("input cursor-pointer appearance-none rounded-xl pr-9", error && "border-danger")}
              {...input}
              {...rest}
            >
              {options?.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
              {groups?.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </optgroup>
              ))}
            </Control>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          </div>
        ) : (
          <Control
            id={id}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            className={cn("input", as === "textarea" && "min-h-32 resize-y", error && "border-danger")}
            {...input}
            {...rest}
          />
        )
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-text-muted">{hint}</p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-semibold text-danger">{error}</p>
      )}
    </div>
  );
}
