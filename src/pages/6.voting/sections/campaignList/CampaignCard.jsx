/* Campaign Card */
import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

import Icon from "@/components/ui/Icon";
import { compactCount, timeLeftLabel } from "@/utils/voting";

/**
 * A campaign, kept calm: the picture with one tag on it (time left, or the
 * winner once it's over), then the title and a single quiet line of facts.
 * The whole card is the link.
 */
export default function CampaignCard({ campaign }) {
  const finished = campaign.status === "finished";
  const facts = [campaign.category, `${campaign.participants} contestants`, `${compactCount(campaign.totalVotes)} votes`].filter(Boolean);

  return (
    <Link to={`/voting/${campaign.id}`} className="group block rounded-2xl outline-offset-4">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-surface-card ring-1 ring-white/8 transition-shadow duration-300 group-hover:ring-brand/40 group-hover:shadow-[0_18px_50px_rgb(0_0_0/0.5)]">
        <img
          src={campaign.image}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent" aria-hidden="true" />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-caption font-semibold text-text-primary backdrop-blur-sm">
          {finished ? (
            <>
              <Icon icon={Trophy} className="h-3.5 w-3.5 text-gold" /> {campaign.winner}
            </>
          ) : (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" /> {timeLeftLabel(campaign.endDate)}
            </>
          )}
        </span>
      </div>
      <h3 className="mt-3 line-clamp-1 text-subheading font-bold text-text-primary transition-colors group-hover:text-brand">{campaign.title}</h3>
      <p className="mt-1 text-small text-text-muted">{facts.join(" · ")}</p>
    </Link>
  );
}
