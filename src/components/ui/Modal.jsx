/* Modal */
import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { cn } from "@/utils/cn";

const SIZES = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl" };

/**
 * Portal dialog. `dismissable={false}` blocks Escape, the backdrop and the
 * close button, for work that must not be abandoned by a stray click, such
 * as an upload in flight.
 */
export default function Modal({ isOpen, onClose, title, size = "md", dismissable = true, footer, children }) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && dismissable && onClose?.();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, dismissable, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-1000 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-surface-primary/80 backdrop-blur-md" onClick={dismissable ? onClose : undefined} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-surface-elevated/95 shadow-2xl backdrop-blur-xl",
          SIZES[size],
        )}
      >
        <div className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full bg-brand/20 blur-[100px]" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/5 p-6 md:px-8">
          <div className="flex items-center gap-3">
            <span className="h-6 w-2 rounded-full bg-brand" />
            <h3 id={titleId} className="text-xl font-bold tracking-tight text-text-primary">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={!dismissable}
            aria-label="Close"
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-xl text-text-muted transition-colors hover:bg-brand/5 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-6 md:p-8">{children}</div>

        {footer && <div className="relative z-10 border-t border-white/5 p-6 md:px-8">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
