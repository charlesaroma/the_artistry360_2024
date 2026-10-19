/* Kpi Grid */
import { Link } from "react-router-dom";
import { Banknote, Eye, GraduationCap, Mail, UserCheck, Vote } from "lucide-react";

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

export default function KpiGrid({ revenue, members, streaming, voting, queues }) {
  // Month-on-month change in whole percent; 0 when there is no last month to compare.
  const change = revenue.lastMonth ? Math.round(((revenue.thisMonth - revenue.lastMonth) / revenue.lastMonth) * 100) : 0;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      <Tile label="Revenue" icon={Banknote} value={formatUGXCompact(revenue.thisMonth)} detail={`${change >= 0 ? "+" : ""}${change}% vs last month`} trend={change >= 0 ? "up" : "down"} />
      <Tile label="Subscribers" icon={UserCheck} value={members.subscribers.toLocaleString()} detail={`+${members.subscribersChange} this month`} trend="up" />
      <Tile label="Views" icon={Eye} value={streaming.views.toLocaleString()} detail={`${streaming.published} titles live`} to="/studio/streaming" />
      <Tile label="Live campaigns" icon={Vote} value={voting.live.length} detail={`${voting.totalVotes.toLocaleString()} votes cast`} to="/studio/voting" />
      <Tile label="Students" icon={GraduationCap} value={members.activeStudents} detail={`${members.freeMembers.toLocaleString()} free members`} />
      <Tile label="Enquiries" icon={Mail} value={queues.enquiriesUnread} detail="unread" />
    </div>
  );
}
