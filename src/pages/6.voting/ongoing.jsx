/* Ongoing Campaigns */
import { NavLink } from "react-router-dom";
import { useCampaigns } from "@/store/tanstackStore/queries/site";
import CampaignCard from "@/pages/6.voting/sections/campaignList/CampaignCard";
import RunCampaignCTA from "@/pages/6.voting/sections/RunCampaignCTA";
import Icon from "@/components/ui/Icon";
import { ArchiveX, ArrowLeft } from "lucide-react";

const OngoingCampaigns = () => {
  const { data: allCampaigns = [] } = useCampaigns();
  // Only campaigns open for voting right now.
  const ongoingCampaigns = allCampaigns.filter((c) => c.status === "ongoing");

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans page-top section-b relative z-0 overflow-hidden">
      <div className="shell relative z-10">
        {/* Back Button */}
        <NavLink
          to="/voting"
          className="flex min-h-11 items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-10 transition-colors w-fit"
        >
          <Icon icon={ArrowLeft} className="w-4 h-4" />
          <span>Back to Voting Hub</span>
        </NavLink>

        <div className="text-center mb-16">
          <h1 className="text-title text-white mb-4 drop-shadow-md">
            Ongoing <span className="text-brand">Campaigns</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            These are the active campaigns. Cast your votes and support the
            participants before time runs out!
          </p>
        </div>

        {/* Campaign Grid, or an empty state when none are running. */}
        <div className="mb-24 grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {ongoingCampaigns.map((camp) => (
            <CampaignCard key={camp.id} campaign={camp} />
          ))}
          {ongoingCampaigns.length === 0 && (
            <div className="col-span-full flex flex-col items-center section-y text-text-muted gap-3">
              <Icon
                icon={ArchiveX}
                className="w-10 h-10 opacity-40"
              />
              <p className="text-sm uppercase tracking-widest font-bold">
                No active campaigns
              </p>
            </div>
          )}
        </div>

        <RunCampaignCTA />
      </div>
    </div>
  );
};

export default OngoingCampaigns;
