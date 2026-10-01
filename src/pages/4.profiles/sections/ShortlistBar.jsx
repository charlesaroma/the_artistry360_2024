/* Shortlist Bar */
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Send } from "lucide-react";

import { shortlist, useShortlist } from "@/store/context/shortlist";

/**
 * Appears once a talent is shortlisted: how many, clear, and the way to ask.
 * Rendered into <body> (a portal): the talents pages' root is `relative z-0`,
 * a layer of its own, so anything fixed inside it sits under the footer
 * (z-10) however high its own z-index.
 */
export default function ShortlistBar() {
  const ids = useShortlist();
  if (!ids.length) return null;
  return createPortal(
    <div className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <div role="region" aria-label="Your shortlist" className="flex w-full max-w-xl items-center gap-3 rounded-full border border-white/10 bg-surface-elevated/95 py-2 pl-5 pr-2 shadow-[0_20px_60px_rgb(0_0_0/0.6)] backdrop-blur-xl">
        <p className="min-w-0 flex-1 truncate text-sm text-text-primary">
          <span className="font-bold text-brand">{ids.length}</span> {ids.length === 1 ? "talent" : "talents"} shortlisted
          <span className="hidden text-text-muted sm:inline"> · {ids.join(", ")}</span>
        </p>
        <button type="button" onClick={shortlist.clear} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-text-muted hover:text-text-primary">
          Clear
        </button>
        <Link to="/profile/book" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-brand px-5 text-sm font-bold text-black hover:bg-brand-light">
          <Send className="h-4 w-4" aria-hidden="true" /> Request booking
        </Link>
      </div>
    </div>,
    document.body,
  );
}
