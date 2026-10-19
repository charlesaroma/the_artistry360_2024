/* Most Booked Talent */
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import Panel from "@/StudioDashboard/components/Panel";
import { bookingQueries, publicTalentQueries } from "@/store/tanstackStore/queries/admin";

const TOP = 5;

/**
 * Talent ranked by booking requests (declined ones don't count), with how
 * many became confirmed bookings. Counted from the requests themselves, so
 * it is always in step with Website › Bookings.
 */
export default function MostBooked() {
  const { data: bookings = [] } = useQuery(bookingQueries.list());
  const { data: talent = [] } = useQuery(publicTalentQueries.list());

  const ranked = useMemo(() => {
    const tally = new Map();
    for (const b of bookings) {
      if (b.status === "declined") continue;
      for (const id of b.talentIds) {
        const t = tally.get(id) ?? { id, requests: 0, confirmed: 0 };
        t.requests += 1;
        if (b.status === "confirmed") t.confirmed += 1;
        tally.set(id, t);
      }
    }
    return [...tally.values()].sort((a, b) => b.requests - a.requests || b.confirmed - a.confirmed).slice(0, TOP);
  }, [bookings]);
  const byId = new Map(talent.map((t) => [t.talentId, t]));
  // Bars are scaled to the top talent, so the leader is always full width.
  const most = ranked[0]?.requests ?? 1;

  return (
    <Panel title="Most booked talent" action={{ to: "/studio/bookings", label: "All bookings" }} className="h-full">
      {ranked.length === 0 ? (
        <p className="text-sm text-text-muted">No booking requests yet.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {ranked.map((r, i) => (
            <li key={r.id} className="flex items-center gap-3">
              <span className="w-4 text-right font-mono text-xs text-text-muted">{i + 1}</span>
              {/* A grey square stands in when the talent is no longer listed. */}
              {byId.get(r.id) ? <img src={byId.get(r.id).profileImg} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="h-10 w-10 rounded-lg bg-white/5" />}
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-text-primary">
                    <span className="font-mono text-brand">{r.id}</span> {byId.get(r.id)?.firstName}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-text-muted">{r.requests} req · {r.confirmed} confirmed</span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/5">
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${(r.requests / most) * 100}%` }} />
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
