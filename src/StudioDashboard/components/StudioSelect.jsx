/* Studio Select — styled replacement for raw <select> across the Studio */
import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Drop-in for any <select>. Wraps it in a relative div, hides the browser's
 * native arrow, and places a consistent ChevronDown icon on the right.
 * Pass `className` to override sizing or spacing for inline / compact uses.
 */
export default function StudioSelect({ className, wrapperClassName, children, ...props }) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select
        className={cn(
          "w-full cursor-pointer appearance-none rounded-xl border border-border-subtle bg-surface-primary px-4 py-3 pr-9 text-sm text-text-primary transition-colors focus:border-brand focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
        aria-hidden="true"
      />
    </div>
  );
}
