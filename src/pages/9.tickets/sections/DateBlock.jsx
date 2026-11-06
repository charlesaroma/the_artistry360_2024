/* Date Block */
// The event's day as a small calendar tile: month over day. Empty without a date.
export default function DateBlock({ startsAt, className = "" }) {
  if (!startsAt) return null;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return null;
  return (
    <span className={`flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-xl bg-black/70 text-center ring-1 ring-white/15 backdrop-blur-sm ${className}`} aria-hidden="true">
      <span className="w-full bg-brand py-0.5 text-[10px] font-bold uppercase tracking-widest text-black">{d.toLocaleString("en-GB", { month: "short" })}</span>
      <span className="py-1 text-xl font-bold leading-none tabular-nums text-text-primary">{d.getDate()}</span>
    </span>
  );
}
