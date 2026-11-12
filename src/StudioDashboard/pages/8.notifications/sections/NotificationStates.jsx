/* Notification States */
// What the feed shows instead of rows: a skeleton while it loads, a way to retry when it did not, and a calm
// message when there is nothing (said differently for "all caught up" and "nothing in this filter").
import { BellOff, CircleCheck, RotateCw, TriangleAlert } from "lucide-react";

import Button from "@/components/ui/Button";

export function FeedSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading notifications" className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
      {[0, 1, 2, 3, 4].map((n) => (
        <div key={n} className="flex items-start gap-4 px-5 py-4">
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-white/5" />
          <div className="flex flex-1 flex-col gap-2.5 pt-1">
            <div className="h-3.5 w-2/5 animate-pulse rounded bg-white/5" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-white/[0.04]" />
            <div className="h-2.5 w-1/5 animate-pulse rounded bg-white/[0.04]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeedError({ onRetry, retrying }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-danger/30 bg-danger/5 px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-danger/10 text-danger"><TriangleAlert className="h-6 w-6" aria-hidden="true" /></span>
      <div>
        <p className="font-bold text-text-primary">Your notifications didn't load</p>
        <p className="mt-1 text-sm text-text-muted">Check your connection and try again. Nothing is lost.</p>
      </div>
      <Button variant="ghost" onClick={onRetry} loading={retrying} className="btn-sm"><RotateCw className="h-4 w-4" aria-hidden="true" /> Try again</Button>
    </div>
  );
}

export function FeedEmpty({ filtered, onReset }) {
  const Glyph = filtered ? BellOff : CircleCheck;
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border-subtle px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-text-muted"><Glyph className="h-7 w-7" aria-hidden="true" /></span>
      <div>
        <p className="font-bold text-text-primary">{filtered ? "Nothing matches that filter" : "You're all caught up"}</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-text-muted">
          {filtered ? "Try a different filter to see the rest." : "New messages, bookings, requests and payouts appear here as they arrive."}
        </p>
      </div>
      {filtered && <Button variant="ghost" onClick={onReset} className="btn-sm">Show everything</Button>}
    </div>
  );
}
