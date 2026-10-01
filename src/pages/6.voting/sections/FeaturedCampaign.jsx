/* Featured Campaign */
import { Link } from "react-router-dom";
import { Vote } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { useCampaign } from "@/store/tanstackStore/queries/site";
import { compactCount, timeLeftLabel } from "@/utils/voting";

/**
 * The campaign to vote in now, full width: its picture, what it is, how long
 * is left, Vote now, and who's leading. One clear action, not a menu.
 */
export default function FeaturedCampaign({ campaign }) {
  const { data } = useCampaign(campaign.id);
  const leaders = (data?.participants ?? []).slice(0, 3);

  return (
    <section aria-labelledby="featured-title" className="relative isolate overflow-hidden rounded-3xl ring-1 ring-white/8">
      <img src={campaign.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black via-black/75 to-black/20" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-transparent to-transparent" aria-hidden="true" />

      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:p-14">
        {/* ── What it is ── */}
        <div className="max-w-xl">
          <p className="eyebrow mb-4">Featured · {campaign.category}</p>
          <h2 id="featured-title" className="text-title text-balance">{campaign.title}</h2>
          <p className="mt-4 line-clamp-2 text-lead text-text-secondary">{campaign.description}</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-text-secondary">
            <span className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" /> {timeLeftLabel(campaign.endDate)}
            </span>
            <span aria-hidden="true">·</span> {compactCount(campaign.totalVotes)} votes
            <span aria-hidden="true">·</span> {campaign.participants} contestants
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={`/voting/${campaign.id}`} className="btn btn-primary">
              <Icon icon={Vote} className="h-5 w-5" /> Vote now
            </Link>
            <a href="#how-voting-works" className="btn btn-ghost">How voting works</a>
          </div>
        </div>

        {/* ── Leading now ── */}
        {leaders.length > 0 && (
          <div className="rounded-2xl bg-black/45 p-5 ring-1 ring-white/10 backdrop-blur-md">
            <p className="mb-4 text-caption font-bold uppercase tracking-[0.14em] text-text-muted">Leading now</p>
            <ol className="flex flex-col gap-3">
              {leaders.map((p, i) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-4 text-small font-bold text-text-muted">{i + 1}</span>
                  <img src={p.photo} alt="" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/10" />
                  <span className="min-w-0 flex-1 truncate text-small font-semibold text-text-primary">{p.fullName}</span>
                  <span className="text-small text-text-secondary">{compactCount(p.votes)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
