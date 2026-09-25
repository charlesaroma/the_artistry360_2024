import ReactDOM from "react-dom";
import ShareSection from "@/pages/6.voting/sections/campaignDetail/ShareSection";
import Icon from "@/components/ui/Icon";
import { ArrowRight, CircleCheck, Crown, Vote, X, Zap } from "lucide-react";

const VoteModal = ({ participant, campaign, onClose, onFreeVote, onBoost }) => {
  if (!participant || !campaign) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-surface-primary/80 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-surface-card border border-border-default rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col z-10 animate-fade-in-up my-auto max-h-[95vh] custom-scrollbar">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-black/40 hover:bg-black/60 text-white rounded-full backdrop-blur-md transition-colors z-20"
        >
          <Icon icon={X} className="w-4 h-4" />
        </button>

        {/* ─── Hero Image ─── */}
        <div className="w-full h-48 lg:h-56 relative shrink-0">
          <img
            src={participant.photo}
            alt={participant.fullName}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-surface-card to-transparent pointer-events-none"></div>

          <div className="absolute bottom-4 left-6 right-6">
            <div className="inline-block px-2.5 py-1 bg-surface-primary/80 backdrop-blur-md border border-white/10 rounded-lg mb-2">
              <span className="text-white text-[10px] font-mono font-bold">
                #{participant.contestantNumber}
              </span>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-lg leading-tight">
              {participant.fullName}
            </h2>
            <p className="text-brand text-xs font-bold uppercase tracking-widest mt-1">
              {campaign.title}
            </p>
          </div>
        </div>

        {/* ─── Body ─── */}
        <div className="p-4 md:p-6 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
          {/* Current Votes */}
          <div className="flex items-center justify-between p-3 bg-surface-elevated/50 border border-border-default rounded-xl">
            <span className="text-text-muted text-xs font-bold uppercase tracking-widest">
              Current Support
            </span>
            <div className="flex items-center gap-2">
              <Icon icon={Vote} className="w-4 h-4 text-brand" />
              <span className="text-white font-mono text-xl font-bold">
                {participant.votes.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* Free Vote */}
            <button
              onClick={onFreeVote}
              className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl border border-brand bg-brand/10 hover:bg-brand/20 text-brand transition-all group shrink-0"
            >
              <Icon
                icon={CircleCheck}
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              />
              <span className="font-bold text-xs tracking-wide">Free Vote</span>
              <span className="text-[9px] uppercase tracking-widest opacity-80 mt-0.5">
                1 per day
              </span>
            </button>

            {/* Boost */}
            <button
              onClick={onBoost}
              className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl border border-transparent bg-brand text-surface-primary hover:bg-brand-light transition-all shadow-[0_8px_20px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] group shrink-0"
            >
              <Icon
                icon={Zap}
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              />
              <span className="font-bold text-xs tracking-wide">Boost</span>
              <span className="text-[9px] uppercase tracking-widest opacity-90 mt-0.5">
                Buy votes
              </span>
            </button>
          </div>

          {/* VIP Banner */}
          <div className="w-full flex items-center justify-between p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl cursor-pointer hover:bg-amber-500/20 transition-colors group shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Icon icon={Crown} className="w-4 h-4 text-amber-500" />
              </div>
              <div className="flex flex-col">
                <span className="text-amber-500 text-xs font-bold uppercase tracking-widest">
                  Become a VIP Voter
                </span>
                <span className="text-text-muted text-[10px]">
                  Unlimited votes + Free event ticket
                </span>
              </div>
            </div>
            <Icon
              icon={ArrowRight}
              className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition-transform"
            />
          </div>

          <hr className="border-border-default" />

          {/* Share Section */}
          <ShareSection
            url={window.location.href}
            name={participant.fullName}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default VoteModal;
