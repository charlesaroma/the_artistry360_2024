import { NavLink } from "react-router-dom";
import { BADGE_CONFIG, daysLeft } from "@/utils/voting";
import Icon from "@/components/ui/Icon";
import { ArrowRight, Users } from "lucide-react";

const OngoingCampaignCard = ({ campaign }) => {
  const badge = BADGE_CONFIG[campaign.organizerBadge];
  const days = daysLeft(campaign.endDate);

  return (
    <NavLink
      to={`/voting/${campaign.id}`}
      className="group relative flex flex-col bg-surface-card/70 backdrop-blur-sm border border-border-default rounded-2xl overflow-hidden shadow-lg hover:border-brand/40 hover:shadow-[0_12px_40px_color-mix(in_oklab,var(--color-brand)_12%,transparent)] hover:-translate-y-1 transition-all duration-300"
    >
      {/* ─── Image ─── */}
      <div className="w-full h-48 overflow-hidden relative">
        <img
          src={campaign.image}
          alt={campaign.title}
          className="w-full h-full object-cover brightness-[0.7] group-hover:brightness-90 group-hover:scale-105 transition-all duration-700"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-surface-card to-transparent pointer-events-none"></div>

        {/* Live Badge */}
        <div className="absolute top-3 left-3 px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/40 rounded-full flex items-center gap-1.5 backdrop-blur-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_color-mix(in_oklab,var(--color-success)_80%,transparent)]"></div>
          <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
            Live
          </span>
        </div>

        {/* Days left */}
        <div className="absolute top-3 right-3 px-2.5 py-1 bg-surface-primary/80 backdrop-blur-sm border border-white/10 rounded-full">
          <span className="text-text-secondary text-[10px] font-bold tracking-widest uppercase">
            {days}d left
          </span>
        </div>

        {/* Category chip */}
        <div className="absolute bottom-3 left-3 px-2 py-0.5 bg-surface-primary/80 border border-border-default rounded-lg backdrop-blur-sm">
          <span className="text-text-muted text-[9px] font-bold uppercase tracking-widest">
            {campaign.category}
          </span>
        </div>
      </div>

      {/* ─── Details ─── */}
      <div className="p-5 flex flex-col flex-1">
        {badge && (
          <div
            className={`inline-flex items-center gap-1 self-start px-2 py-0.5 border rounded-md text-[9px] font-bold uppercase tracking-widest mb-2 ${badge.color}`}
          >
            <Icon icon={badge.icon} className="w-2.5 h-2.5" />
            {campaign.organizer}
          </div>
        )}

        <h3 className="text-lg font-bold mb-4 tracking-wide text-text-primary group-hover:text-brand transition-colors duration-300 line-clamp-2 flex-1">
          {campaign.title}
        </h3>

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-border-default pt-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-text-muted">
              <Icon icon={Users} className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold tracking-widest uppercase">
                <span className="text-text-primary text-xs mr-1">
                  {campaign.participants}
                </span>
                Contestants
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-brand/10 text-brand border border-brand/20 group-hover:bg-brand group-hover:text-surface-primary transition-colors">
            <Icon icon={ArrowRight} className="w-4 h-4" />
          </div>
        </div>
      </div>
    </NavLink>
  );
};

export default OngoingCampaignCard;
