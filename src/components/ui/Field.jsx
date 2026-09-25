/* Form Field */
import { useId } from "react";

import { cn } from "@/utils/cn";

/**
 * Label, control and error in one place, wired for screen readers. Pass a
 * react-hook-form `register(...)` result as `input`, `options` for a select,
 * or a custom control as children.
 */
export default function Field({ label, error, hint, as, options, input, className, children, ...rest }) {
  const id = useId();
  const Control = as ?? (options ? "select" : "input");
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-widest text-text-secondary">
        {label}
      </label>
      {children ?? (
        <Control
          id={id}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn("input", as === "textarea" && "min-h-32 resize-y", error && "border-danger")}
          {...input}
          {...rest}
        >
          {options?.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Control>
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
