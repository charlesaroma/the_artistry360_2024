/* Panel */
import { Link } from "react-router-dom";

import { cn } from "@/utils/cn";

/**
 * The one card shape in the Studio: same radius, border, padding and header
 * rhythm everywhere, so pages line up without per-page spacing.
 */
export default function Panel({ title, action, className, bodyClassName, children }) {
  return (
    <section className={cn("flex flex-col rounded-2xl border border-border-default bg-surface-card/60 p-5 md:p-6", className)}>
      {(title || action) && (
        <header className="mb-4 flex min-h-8 items-center justify-between gap-4">
          {title && <h2 className="text-xs font-bold uppercase tracking-widest text-text-primary">{title}</h2>}
          {action && (
            <Link to={action.to} className="text-xs font-bold text-brand hover:underline">
              {action.label}
            </Link>
          )}
        </header>
      )}
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}
