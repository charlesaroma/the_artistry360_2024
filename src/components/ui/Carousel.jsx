/* Carousel */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/utils/cn";

const arrowClass =
  "absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/10 bg-surface-primary/60 text-text-primary shadow-lg backdrop-blur-sm transition-colors hover:border-brand hover:bg-brand hover:text-surface-primary focus-visible:outline-2 focus-visible:outline-brand";

/**
 * Native scroll-snap carousel: swipe and trackpad for free, no slide clones.
 * Autoplay advances one slide and wraps at the end; it stops while hovered,
 * focused, off screen in a hidden tab, or when reduced motion is asked for.
 *
 * `slideClassName` sets the width per breakpoint, e.g. "basis-1/2 lg:basis-1/3".
 */
export default function Carousel({ items, renderItem, getKey = (item) => item.id, slideClassName, autoplay = 0, arrows = false, label, className }) {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);

  const step = (dir) => {
    const track = trackRef.current;
    if (!track?.firstElementChild) return;
    const width = track.firstElementChild.getBoundingClientRect().width;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    else track.scrollBy({ left: dir * width, behavior: "smooth" });
  };

  useEffect(() => {
    if (!autoplay || paused || !items.length) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) step(1);
    }, autoplay);
    return () => clearInterval(id);
  }, [autoplay, paused, items.length]);

  return (
    <div
      className={cn("relative", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul ref={trackRef} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth">
        {items.map((item, i) => (
          <li key={getKey(item)} className={cn("shrink-0 snap-start", slideClassName)} aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
            {renderItem(item, i)}
          </li>
        ))}
      </ul>
      {arrows && (
        <>
          <button type="button" onClick={() => step(-1)} aria-label="Previous slide" className={cn(arrowClass, "left-4")}>
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next slide" className={cn(arrowClass, "right-4")}>
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
