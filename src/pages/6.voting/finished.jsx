/* Finished Campaigns */
import { NavLink } from "react-router-dom";
import { useCampaigns } from "@/store/tanstackStore/queries/site";
import CampaignCard from "@/pages/6.voting/sections/campaignList/CampaignCard";
import Icon from "@/components/ui/Icon";
import { ArrowLeft, History } from "lucide-react";

const FinishedCampaigns = () => {
  const { data: allCampaigns = [] } = useCampaigns();
  // Most recently ended first.
  const finishedCampaigns = allCampaigns.filter((c) => c.status === "finished").sort((a, b) => (b.endDate ?? "").localeCompare(a.endDate ?? ""));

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
            Finished <span className="text-text-secondary">Campaigns</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Relive past glories and see who emerged victorious in our previous
            challenges.
          </p>
        </div>

        <div className="mb-24 grid w-full grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {finishedCampaigns.map((camp) => (
            <CampaignCard key={camp.id} campaign={camp} />
          ))}
          {finishedCampaigns.length === 0 && (
            <div className="col-span-full flex flex-col items-center section-y text-text-muted gap-3">
              <Icon icon={History} className="w-10 h-10 opacity-40" />
              <p className="text-sm uppercase tracking-widest font-bold">
                No past campaigns
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinishedCampaigns;
