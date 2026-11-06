/* Countdown */
// "Starts in 12 days 4 hours": ticks each minute, disappears once it has started.
import { useEffect, useState } from "react";

export default function Countdown({ startsAt, className = "" }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  if (!startsAt) return null;
  const left = new Date(startsAt).getTime() - now;
  if (!(left > 0)) return null;

  const mins = Math.floor(left / 60_000);
  const parts = [
    [Math.floor(mins / 1440), "day"],
    [Math.floor((mins % 1440) / 60), "hour"],
    [mins % 60, "min"],
  ];
  // Days and hours when far off; hours and minutes when near.
  const shown = parts[0][0] > 0 ? parts.slice(0, 2) : parts.slice(1);
  return (
    <p className={`inline-flex items-center gap-2 text-small font-semibold text-text-primary ${className}`} aria-label={`Starts in ${shown.map(([n, u]) => `${n} ${u}${n === 1 || u === "min" ? "" : "s"}`).join(" ")}`}>
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
      </span>
      <span aria-hidden="true">
        Starts in {shown.map(([n, u], i) => <span key={u}>{i > 0 && " "}<strong className="tabular-nums">{n}</strong> {u}{n === 1 || u === "min" ? "" : "s"}</span>)}
      </span>
    </p>
  );
}
