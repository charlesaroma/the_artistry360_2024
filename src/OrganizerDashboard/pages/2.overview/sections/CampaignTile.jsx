/* Campaign Tile */
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, ImageOff, TriangleAlert, UsersRound } from "lucide-react";

import CampaignStatusChip from "@/OrganizerDashboard/components/CampaignStatusChip";
import SetupChecklist from "@/OrganizerDashboard/components/SetupChecklist";
import { day, stateOf } from "@/OrganizerDashboard/lib/campaignState";
import { formatUGX } from "@/utils/formatCurrency";
import { daysLeft } from "@/utils/voting";

function Stat({ label, value, to }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-text-muted">{label}</dt>
      <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums text-text-primary">
        {to ? (
          <Link to={to} className="group/link inline-flex flex-col items-start rounded-sm outline-offset-4 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
            <span>{value}</span>
            <span className="font-sans text-xs font-semibold text-brand">View participants</span>
          </Link>
        ) : value}
      </dd>
    </div>
  );
}

/** One campaign on the overview: banner, state, dates, and either the setup checklist (draft) or its numbers. */
export default function CampaignTile({ campaign: c }) {
  const state = stateOf(c);
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-white/8 bg-surface-card/60">
      <Link to={`/organizer/campaigns/${c.id}`} className="relative block aspect-[16/7] bg-surface-elevated" tabIndex={-1} aria-hidden="true">
        {c.image ? <img src={c.image} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-text-muted"><ImageOff className="h-8 w-8" /></span>}
        <span className="absolute left-3 top-3"><CampaignStatusChip campaign={c} /></span>
      </Link>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div>
          <h2 className="text-subheading font-bold text-text-primary">{c.title}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-text-muted">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {day(c.startDate)} – {day(c.endDate)}
            {state === "live" && <span className="font-semibold text-success">· {daysLeft(c.endDate, c.endTime)} days left</span>}
          </p>
        </div>

        {state === "takenDown" && (
          <p className="flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Taken down by The Artistry360: {c.takenDown.reason}
          </p>
        )}

        {state === "draft" ? (
          <SetupChecklist campaign={c} />
        ) : (
          <dl className="grid grid-cols-3 gap-3">
            <Stat label="Votes" value={c.totalVotes.toLocaleString()} />
            <Stat label="Participants" value={c.participants} to={`/organizer/campaigns/${c.id}/contestants`} />
            <Stat label="Revenue" value={formatUGX(c.revenueFromVotesUGX + c.revenueFromVipUGX).replace("UGX", "").trim()} />
          </dl>
        )}

        <div className="mt-auto flex flex-wrap gap-2">
          <Link to={`/organizer/campaigns/${c.id}`} className="btn btn-ghost btn-sm">
            {state === "draft" ? "Continue setting up" : "Manage campaign"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to={`/organizer/campaigns/${c.id}/contestants`} className="btn btn-ghost btn-sm">
            <UsersRound className="h-4 w-4" aria-hidden="true" /> Participants
          </Link>
        </div>
      </div>
    </article>
  );
}
