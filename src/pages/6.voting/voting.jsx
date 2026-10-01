/* Voting */
import { Link } from "react-router-dom";

import FeaturedCampaign from "@/pages/6.voting/sections/FeaturedCampaign";
import HowVotingWorks from "@/pages/6.voting/sections/HowVotingWorks";
import RunCampaignCTA from "@/pages/6.voting/sections/RunCampaignCTA";
import CampaignCard from "@/pages/6.voting/sections/campaignList/CampaignCard";
import { useCampaigns } from "@/store/tanstackStore/queries/site";

/** A titled row of campaign cards with a "See all" link. */
function CampaignSection({ id, title, to, campaigns }) {
  if (!campaigns.length) return null;
  return (
    <section aria-labelledby={id}>
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id={id} className="text-heading">{title}</h2>
        <Link to={to} className="text-small font-semibold text-brand hover:underline">See all</Link>
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((c) => <CampaignCard key={c.id} campaign={c} />)}
      </div>
    </section>
  );
}

/**
 * The voting home opens on the competitions themselves: the featured
 * campaign with who's leading, every live campaign (ending soonest first),
 * recent winners, the rules in three steps, and running your own.
 */
export default function VotingPage() {
  const { data: campaigns = [] } = useCampaigns();
  const live = campaigns.filter((c) => c.status === "ongoing").sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
  const finished = campaigns.filter((c) => c.status === "finished");
  const featured = live.find((c) => c.featured) ?? [...live].sort((a, b) => b.totalVotes - a.totalVotes)[0];
  const others = live.filter((c) => c !== featured);

  return (
    <div className="page-top section-b relative w-full">
      <div className="shell flex flex-col gap-[clamp(3.5rem,7vw,6rem)]">
        <header className="max-w-2xl">
          <p className="eyebrow mb-3">Voting</p>
          <h1 className="text-display text-balance">Vote for your favourites</h1>
          <p className="mt-4 text-lead text-text-secondary">Actors, models, filmmakers and performers, chosen by you. One free vote a day in every campaign.</p>
        </header>

        {featured && <FeaturedCampaign campaign={featured} />}
        <CampaignSection id="live-title" title="Live now" to="/voting/ongoing" campaigns={others.slice(0, 6)} />
        <CampaignSection id="winners-title" title="Recent winners" to="/voting/finished" campaigns={finished.slice(0, 3)} />
        <HowVotingWorks />
        <RunCampaignCTA />
      </div>
    </div>
  );
}
