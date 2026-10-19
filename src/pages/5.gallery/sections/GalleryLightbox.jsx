/* Gallery Lightbox */
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { cn } from "@/utils/cn";

const SWIPE_PX = 50;

/**
 * One photo full screen, with the rest of the filtered set a step away:
 * previous / next buttons, arrow keys, swipe on phones, and a film strip of
 * thumbnails to jump anywhere. Esc or the backdrop closes it; focus goes
 * back to the photo that opened it.
 */
export default function GalleryLightbox({ images, index, onIndex, onClose }) {
  const closeRef = useRef(null);
  const stripRef = useRef(null);
  const touchX = useRef(null);
  const count = images.length;
  const photo = images[index];
  const go = (step) => onIndex((index + step + count) % count);

  // Open: lock the page, focus Close, and hand focus back on the way out.
  useEffect(() => {
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onIndex((index + 1) % count);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onIndex, onClose]);

  // Keep the current thumbnail in view as the photo changes.
  useEffect(() => {
    stripRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!photo) return null;
  // Untitled photos are named by their category.
  const caption = photo.title || `${photo.category} photo`;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${count}: ${caption}`} className="fixed inset-0 z-9999 flex flex-col bg-surface-primary/95 backdrop-blur-xl" onClick={onClose}>
      {/* Top Bar: caption, position and Close. Clicks here don't reach the backdrop, which closes. */}
      <div className="flex items-center justify-between gap-4 p-4 sm:p-6" onClick={(e) => e.stopPropagation()}>
        <p className="min-w-0 text-sm">
          <span className="block truncate font-bold text-text-primary">{caption}</span>
          <span className="text-xs uppercase tracking-widest text-text-muted">{photo.category} · {index + 1} / {count}</span>
        </p>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border-default bg-surface-card/80 text-text-primary transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary">
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20"
        // Swipe left or right past SWIPE_PX to change photo.
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
          touchX.current = null;
          if (Math.abs(dx) > SWIPE_PX && count > 1) go(dx < 0 ? 1 : -1);
        }}
      >
        <img key={photo.id} src={photo.image} alt={caption} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-2xl border border-border-default object-contain shadow-2xl" />
        {/* Previous and Next, only when there is more than one photo. */}
        {count > 1 && (
          <>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous photo" className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-border-default bg-surface-card/80 text-text-primary transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary sm:left-6">
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next photo" className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-border-default bg-surface-card/80 text-text-primary transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary sm:right-6">
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip: the current one is marked and kept in view. */}
      {count > 1 && (
        <div ref={stripRef} role="group" aria-label="All photos" className="flex shrink-0 gap-2 overflow-x-auto px-4 py-4 sm:justify-center sm:px-6" onClick={(e) => e.stopPropagation()}>
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onIndex(i)}
              aria-label={`Photo ${i + 1}: ${img.title || img.category}`}
              aria-current={i === index ? "true" : undefined}
              className={cn("h-16 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:h-20 sm:w-16", i === index ? "border-brand opacity-100" : "border-transparent opacity-50 hover:opacity-100")}
            >
              <img src={img.image} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}
