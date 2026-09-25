import { NavLink } from "react-router-dom";
import { useCampaigns } from "@/hooks/useSiteData";
import OngoingCampaignCard from "@/pages/6.voting/sections/campaignList/OngoingCampaignCard";
import RunCampaignCTA from "@/pages/6.voting/sections/RunCampaignCTA";
import Icon from "@/components/ui/Icon";
import { ArchiveX, ArrowLeft } from "lucide-react";

const OngoingCampaigns = () => {
  const { data: allCampaigns = [] } = useCampaigns();
  const ongoingCampaigns = allCampaigns.filter((c) => c.status === "ongoing");

  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 relative z-0 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Back Button */}
        <NavLink
          to="/voting"
          className="flex items-center gap-2 text-text-muted hover:text-brand text-xs font-bold uppercase tracking-widest mb-10 transition-colors w-fit"
        >
          <Icon icon={ArrowLeft} className="w-4 h-4" />
          <span>Back to Voting Hub</span>
        </NavLink>

        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4 drop-shadow-md">
            Ongoing <span className="text-brand">Campaigns</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            These are the active campaigns. Cast your votes and support the
            participants before time runs out!
          </p>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-24">
          {ongoingCampaigns.map((camp) => (
            <OngoingCampaignCard key={camp.id} campaign={camp} />
          ))}
          {ongoingCampaigns.length === 0 && (
            <div className="col-span-full flex flex-col items-center py-20 text-text-muted gap-3">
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
