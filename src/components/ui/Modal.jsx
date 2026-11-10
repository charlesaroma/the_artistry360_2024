/* Modal */
import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { cn } from "@/utils/cn";

const SIZES = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl", xl: "max-w-6xl" };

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
    // Phones: a sheet from the bottom, nearly full width; from sm up: the centred card.
    <div className="fixed inset-0 z-1000 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-surface-primary/80 backdrop-blur-md" onClick={dismissable ? onClose : undefined} />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-surface-elevated/95 shadow-2xl backdrop-blur-xl sm:max-h-[90dvh] sm:rounded-3xl",
          SIZES[size],
        )}
      >
        <div className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full bg-brand/20 blur-[100px]" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/5 px-4 py-3 sm:p-6 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-6 w-2 shrink-0 rounded-full bg-brand" />
            <h3 id={titleId} className="text-subheading min-w-0 text-text-primary">{title}</h3>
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
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">{children}</div>

        {footer && <div className="relative z-10 border-t border-white/5 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 md:px-8">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
