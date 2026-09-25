import Icon from "@/components/ui/Icon";
import { Vote } from "lucide-react";

const ParticipantCard = ({ participant, rank, onClick }) => {
  // Determine rank styling
  const isGold = rank === 1;
  const isSilver = rank === 2;
  const isBronze = rank === 3;

  let borderColor = "border-border-default/50";
  let badgeColor =
    "bg-surface-primary text-text-secondary border-border-default";

  if (isGold) {
    borderColor = "border-amber-400/50 shadow-[0_0_20px_color-mix(in_oklab,var(--color-warning)_15%,transparent)]";
    badgeColor = "bg-amber-500/20 text-amber-400 border-amber-400/50";
  } else if (isSilver) {
    borderColor = "border-slate-300/40 shadow-[0_0_15px_color-mix(in_oklab,var(--color-text-secondary)_10%,transparent)]";
    badgeColor = "bg-slate-300/20 text-slate-300 border-slate-300/40";
  } else if (isBronze) {
    borderColor = "border-orange-600/40 shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand-dark)_10%,transparent)]";
    badgeColor = "bg-orange-600/20 text-orange-400 border-orange-600/40";
  }

  return (
    <div
      onClick={onClick}
      className={`group relative flex flex-col rounded-2xl overflow-hidden border ${borderColor} bg-surface-card/40 backdrop-blur-sm cursor-pointer hover:border-brand hover:shadow-[0_12px_40px_color-mix(in_oklab,var(--color-brand)_20%,transparent)] transition-all duration-500 hover:-translate-y-1`}
    >
      {/* ─── Portrait Image ─── */}
      <div className="relative w-full aspect-square overflow-hidden">
        <img
          src={participant.photo}
          alt={participant.fullName}
          className="w-full h-full object-cover brightness-[0.8] group-hover:brightness-100 group-hover:scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-linear-to-t from-surface-card via-surface-card/40 to-transparent pointer-events-none"></div>

        {/* Hover Overlay: "Click to Vote" */}
        <div className="absolute inset-0 bg-brand/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
          <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-2 bg-brand text-surface-primary px-4 py-2 rounded-full font-bold text-[10px] uppercase tracking-widest shadow-xl">
            <Icon icon={Vote} className="w-4 h-4" />
            Vote Now
          </div>
        </div>

        {/* Contestant Number */}
        <div className="absolute top-3 left-3 px-2 py-1 bg-surface-primary/80 backdrop-blur-md border border-white/10 rounded-lg">
          <span className="text-white text-xs font-mono font-bold">
            #{participant.contestantNumber}
          </span>
        </div>

        {/* Rank Badge */}
        <div
          className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center backdrop-blur-md ${badgeColor}`}
        >
          <span className="text-xs font-bold">{rank}</span>
        </div>
      </div>

      {/* ─── Details ─── */}
      <div className="p-3 flex flex-col relative z-10 -mt-6">
        <h3 className="text-sm font-extrabold text-white tracking-wide mb-0.5 drop-shadow-md truncate">
          {participant.fullName}
        </h3>

        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center gap-1 text-brand">
            <Icon icon={Vote} className="w-3.5 h-3.5" />
            <span className="font-bold text-xs">
              {participant.votes.toLocaleString()}
            </span>
          </div>
          <span className="text-text-muted text-[9px] uppercase tracking-widest">
            Votes
          </span>
        </div>

        {/* Action Button (Visual only, whole card is clickable) */}
        <div className="w-full py-2 rounded-lg border border-border-default/50 text-center text-[10px] font-bold text-text-secondary uppercase tracking-widest group-hover:bg-brand/10 group-hover:border-brand/40 group-hover:text-brand transition-colors">
          View & Vote
        </div>
      </div>
    </div>
  );
};

export default ParticipantCard;
