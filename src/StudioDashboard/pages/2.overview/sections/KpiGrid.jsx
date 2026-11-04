/* Kpi Grid */
import { Link } from "react-router-dom";
import { Banknote, Eye, Mail, UserCheck, Users, Vote } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatUGXCompact } from "@/utils/formatCurrency";

// One headline figure. Tiles with a `to` open the page behind the number.
function Tile({ label, value, detail, trend, icon: Glyph, to }) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-widest text-text-muted">{label}</span>
        <Glyph className="h-4 w-4 text-brand" aria-hidden="true" />
      </div>
      <p className="mt-3 text-2xl font-bold tabular-nums text-text-primary">{value}</p>
      <p className={cn("mt-1 text-xs", trend === "up" ? "text-success" : trend === "down" ? "text-danger" : "text-text-muted")}>{detail}</p>
    </>
  );
  const cls = "block rounded-2xl border border-border-default bg-surface-card/60 p-5 transition-colors";
  return to ? (
    <Link to={to} className={cn(cls, "hover:border-brand/40")}>{body}</Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** The headline figures. Revenue is null for roles that don't see money, and its tile goes. */
export default function KpiGrid({ revenue, members, streaming, voting, queues }) {
  // Month-on-month change in whole percent; none when there is no last month to compare.
  const change = revenue?.lastMonth ? Math.round(((revenue.thisMonth - revenue.lastMonth) / revenue.lastMonth) * 100) : null;

  return (
    <div className={cn("grid grid-cols-2 gap-4 md:grid-cols-3", revenue ? "xl:grid-cols-6" : "xl:grid-cols-5")}>
      {revenue && (
        <Tile
          label="Revenue"
          icon={Banknote}
          value={formatUGXCompact(revenue.thisMonth)}
          detail={change === null ? "this month" : `${change >= 0 ? "+" : ""}${change}% vs last month`}
          trend={change === null ? null : change >= 0 ? "up" : "down"}
        />
      )}
      <Tile
        label="Subscribers"
        icon={UserCheck}
        value={members.subscribers.toLocaleString()}
        detail={`+${members.subscribersChange} this month`}
        trend={members.subscribersChange > 0 ? "up" : null}
        to="/studio/streaming/subscriptions"
      />
      <Tile label="Views" icon={Eye} value={streaming.views.toLocaleString()} detail={`${streaming.published} titles live`} to="/studio/streaming" />
      <Tile label="Live campaigns" icon={Vote} value={voting.live.length} detail={`${voting.totalVotes.toLocaleString()} votes cast`} to="/studio/voting" />
      {/* Live classes are a later phase: with them back, a Students tile (members.activeStudents, GraduationCap) returns here. */}
      <Tile label="Members" icon={Users} value={members.total.toLocaleString()} detail={`${members.freeMembers.toLocaleString()} without a plan`} />
      <Tile label="Enquiries" icon={Mail} value={queues.enquiriesUnread} detail="unread" />
    </div>
  );
}
