/* Campaign Card */
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, Clock, Trophy, Users } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { compactCount, timeLeftLabel } from "@/utils/voting";

/** Status pill shown on the card image */
function StatusBadge({ status, endDate }) {
  if (status === "finished") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-caption font-semibold text-text-muted backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-text-muted" aria-hidden="true" /> Ended
      </span>
    );
  }
  if (status === "upcoming") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-info/20 px-2.5 py-1 text-caption font-semibold text-info backdrop-blur-sm ring-1 ring-info/30">
        <Icon icon={CalendarClock} className="h-3 w-3" /> Upcoming
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-2.5 py-1 text-caption font-semibold text-success backdrop-blur-sm ring-1 ring-success/30">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" /> Live
    </span>
  );
}

/**
 * AfricaVotes-inspired card: portrait image fills the top, category + live/ended
 * badge overlay the image, then title, time + contestants row, total-votes figure,
 * and a "Vote Now →" CTA button. Finished campaigns show the winner instead.
 */
export default function CampaignCard({ campaign }) {
  const finished = campaign.status === "finished";
  const upcoming = campaign.status === "upcoming";
  const isLive = !finished && !upcoming;

  return (
    <div className="group flex flex-col rounded-2xl bg-surface-card ring-1 ring-white/8 transition-all duration-300 hover:ring-brand/40 hover:shadow-[0_18px_50px_rgb(0_0_0/0.5)] overflow-hidden">
      {/* ── Image ── */}
      <Link to={`/voting/${campaign.id}`} className="relative block aspect-[4/3] overflow-hidden shrink-0">
        <img
          src={campaign.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-black/30" aria-hidden="true" />

        {/* Top row: category + status */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/60 px-2.5 py-1 text-caption font-bold uppercase tracking-wider text-text-muted backdrop-blur-sm">
            {campaign.category}
          </span>
          <StatusBadge status={campaign.status} endDate={campaign.endDate} />
        </div>

        {/* Winner ribbon for finished */}
        {finished && campaign.winner && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            <Icon icon={Trophy} className="h-3.5 w-3.5 text-gold" />
            <span className="text-caption font-bold text-white drop-shadow">{campaign.winner}</span>
          </div>
        )}
      </Link>

      {/* ── Body ── */}
      <div className="flex flex-col gap-3 p-4 grow">
        <Link to={`/voting/${campaign.id}`}>
          <h3 className="line-clamp-2 text-subheading font-bold text-text-primary transition-colors group-hover:text-brand leading-snug">
            {campaign.title}
          </h3>
        </Link>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-text-muted">
          {isLive && campaign.endDate && (
            <span className="inline-flex items-center gap-1">
              <Icon icon={Clock} className="h-3 w-3 shrink-0" />
              {timeLeftLabel(campaign.endDate)}
            </span>
          )}
          {upcoming && campaign.startDate && (
            <span className="inline-flex items-center gap-1">
              <Icon icon={CalendarClock} className="h-3 w-3 shrink-0" />
              Starts {new Date(campaign.startDate).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          )}
          {campaign.participants > 0 && (
            <span className="inline-flex items-center gap-1">
              <Icon icon={Users} className="h-3 w-3 shrink-0" />
              {campaign.participants} Contestants
            </span>
          )}
        </div>

        {/* Votes + CTA */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2 border-t border-white/6">
          {!upcoming ? (
            <div className="flex flex-col">
              <span className="text-xl font-extrabold text-white tabular-nums leading-none">
                {compactCount(campaign.totalVotes ?? 0)}
              </span>
              <span className="text-caption text-text-muted mt-0.5">Total Votes</span>
            </div>
          ) : (
            <div className="flex flex-col">
              <span className="text-caption text-text-muted">Registration opening soon</span>
            </div>
          )}

          {!finished && !upcoming && (
            <Link
              to={`/voting/${campaign.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-caption font-bold uppercase tracking-wider text-black transition-colors hover:bg-brand-light"
            >
              Vote Now <Icon icon={ArrowRight} className="h-3.5 w-3.5" />
            </Link>
          )}
          {finished && (
            <Link
              to={`/voting/${campaign.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/8 px-4 py-2 text-caption font-bold uppercase tracking-wider text-text-secondary transition-colors hover:bg-white/12"
            >
              Results <Icon icon={ArrowRight} className="h-3.5 w-3.5" />
            </Link>
          )}
          {upcoming && (
            <Link
              to={`/voting/${campaign.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-info/15 px-4 py-2 text-caption font-bold uppercase tracking-wider text-info ring-1 ring-info/30 transition-colors hover:bg-info/25"
            >
              Preview <Icon icon={ArrowRight} className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
