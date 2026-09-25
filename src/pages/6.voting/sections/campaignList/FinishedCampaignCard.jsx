import Icon from "@/components/ui/Icon";
import { CircleCheck, Trophy, Vote } from "lucide-react";

const FinishedCampaignCard = ({ campaign }) => {
  return (
    <div className="relative flex flex-col bg-surface-card/40 backdrop-blur-sm border border-border-default/50 rounded-2xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-500 cursor-default">
      {/* ─── Image (Dimmed) ─── */}
      <div className="w-full h-40 overflow-hidden relative">
        <img
          src={campaign.image}
          alt={campaign.title}
          className="w-full h-full object-cover brightness-50"
        />
        <div className="absolute inset-0 bg-surface-card/60 mix-blend-multiply"></div>
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-surface-card to-transparent"></div>

        {/* Finished Badge */}
        <div className="absolute top-3 left-3 px-2.5 py-1 bg-surface-primary/80 backdrop-blur-sm border border-white/10 rounded-full flex items-center gap-1.5">
          <Icon
            icon={CircleCheck}
            className="w-3.5 h-3.5 text-text-muted"
          />
          <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
            Ended
          </span>
        </div>
      </div>

      {/* ─── Details ─── */}
      <div className="p-5 flex flex-col flex-1 relative -mt-6">
        {/* Trophy / Winner Badge overriding the top border */}
        <div className="self-start flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-full mb-3 shadow-[0_4px_12px_color-mix(in_oklab,var(--color-warning)_10%,transparent)]">
          <Icon icon={Trophy} className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-amber-500 text-[10px] font-bold uppercase tracking-widest">
            Winner: <span className="text-amber-400">{campaign.winner}</span>
          </span>
        </div>

        <h3 className="text-base font-bold mb-1 tracking-wide text-text-primary line-clamp-2">
          {campaign.title}
        </h3>
        <p className="text-text-secondary text-[12px] mb-4 flex-1 line-clamp-1">
          {campaign.organizer}
        </p>

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-border-default/50 pt-3">
          <div className="flex items-center gap-1.5 text-text-muted">
            <Icon icon={Vote} className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold tracking-widest uppercase">
              <span className="text-text-primary text-xs mr-1">
                {campaign.totalVotes.toLocaleString()}
              </span>
              Total Votes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinishedCampaignCard;
