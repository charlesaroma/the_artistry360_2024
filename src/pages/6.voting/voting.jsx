import { NavLink } from "react-router-dom";

// ─── Shared Components ───
import VotingHero from "@/pages/6.voting/sections/VotingHero";
import Icon from "@/components/ui/Icon";
import { CircleHelp, Flame, History } from "lucide-react";

const VotingPage = () => {
  return (
    <div className="w-full min-h-screen bg-surface-primary text-text-primary font-sans pt-24 pb-24 relative z-0 overflow-hidden">
      {/* ─── Ambient Glows ─── */}
      <div className="absolute inset-0 z-[-1] overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-brand/7 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-brand/4 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* 1. Header Area */}
        <VotingHero />

        {/* 2. Hub Navigation Icons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-12 sm:gap-16 py-10 mt-8 border-t border-border-default/50">
          {/* Ongoing Campaigns Thumbnail */}
          <NavLink
            to="/voting/ongoing"
            className="group flex flex-col items-center gap-4 transition-transform hover:-translate-y-2"
          >
            <div className="w-24 h-24 rounded-2xl bg-surface-card border border-brand/40 flex items-center justify-center shadow-[0_0_30px_color-mix(in_oklab,var(--color-brand)_15%,transparent)] group-hover:shadow-[0_0_40px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] group-hover:bg-brand/10 transition-all overflow-hidden relative">
              <Icon icon={Flame} className="w-12 h-12 text-brand absolute" />
            </div>
            <span className="text-white font-extrabold tracking-wide uppercase text-sm group-hover:text-brand transition-colors">
              Ongoing Campaigns
            </span>
          </NavLink>

          {/* Finished Campaigns Thumbnail */}
          <NavLink
            to="/voting/finished"
            className="group flex flex-col items-center gap-4 transition-transform hover:-translate-y-2"
          >
            <div className="w-24 h-24 rounded-2xl bg-surface-card border border-border-default flex items-center justify-center group-hover:border-slate-400 group-hover:bg-slate-800/50 transition-all overflow-hidden relative">
              <Icon
                icon={History}
                className="w-12 h-12 text-slate-400 absolute"
              />
            </div>
            <span className="text-text-secondary font-extrabold tracking-wide uppercase text-sm group-hover:text-white transition-colors">
              Finished Campaigns
            </span>
          </NavLink>

          {/* How to Vote Thumbnail */}
          <NavLink
            to="/voting/how-to-vote"
            className="group flex flex-col items-center gap-4 transition-transform hover:-translate-y-2"
          >
            <div className="w-24 h-24 rounded-2xl bg-surface-card border border-blue-500/40 flex items-center justify-center group-hover:border-blue-500 group-hover:bg-blue-500/10 transition-all overflow-hidden relative">
              <Icon
                icon={CircleHelp}
                className="w-12 h-12 text-blue-400 absolute"
              />
            </div>
            <span className="text-blue-100 font-extrabold tracking-wide uppercase text-sm group-hover:text-blue-400 transition-colors">
              How to Vote
            </span>
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default VotingPage;
