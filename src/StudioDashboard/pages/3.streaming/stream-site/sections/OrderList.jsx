/* Order List */
import { ArrowDown, ArrowUp, X } from "lucide-react";

const btn = "grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30";

/** A reorderable list with up/down buttons: keyboard-friendly, no drag needed. */
export default function OrderList({ items, getKey, render, onChange, removable = false, label }) {
  // Swap an item with its neighbour; the ends disable the button that would leave the list.
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <ol className="divide-y divide-border-default overflow-hidden rounded-2xl border border-border-default">
      {items.map((item, i) => (
        <li key={getKey(item)} className="flex min-h-14 items-center gap-3 px-4 py-2">
          <span className="w-5 shrink-0 text-xs font-bold tabular-nums text-text-muted">{i + 1}</span>
          <div className="min-w-0 flex-1">{render(item, i)}</div>
          <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${label(item)} up`}><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
          <button type="button" className={btn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${label(item)} down`}><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
          {removable && (
            <button type="button" className={`${btn} hover:bg-danger-muted hover:text-danger`} onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${label(item)}`}><X className="h-4 w-4" aria-hidden="true" /></button>
          )}
        </li>
      ))}
      {!items.length && <li className="px-4 py-6 text-center text-sm text-text-muted">Nothing here yet.</li>}
    </ol>
  );
}
