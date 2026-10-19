/* Voting Info Banner */
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { Crown, Gift, X, Zap } from "lucide-react";

const VotingInfoBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mb-12 relative">
      <div className="bg-surface-card/60 backdrop-blur-md border border-brand/30 rounded-2xl p-5 pr-14 sm:p-6 sm:pr-16 shadow-[0_8px_32px_color-mix(in_oklab,var(--color-brand)_10%,transparent)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 rounded-full blur-[60px] pointer-events-none"></div>

        {/* Info Items */}
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 w-full md:w-auto relative z-10">
          <div className="flex items-center gap-4 group">
            <div className="w-10 h-10 rounded-full bg-success/10 border border-success/30 flex items-center justify-center group-hover:bg-success/20 transition-colors">
              <Icon
                icon={Gift}
                className="w-5 h-5 text-success"
              />
            </div>
            <div>
              <p className="text-white text-sm font-bold">1 Free Vote</p>
              <p className="text-text-muted text-xs uppercase tracking-wider">
                Per user, per day
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 group">
            <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center group-hover:bg-brand/20 transition-colors">
              <Icon
                icon={Zap}
                className="w-5 h-5 text-brand"
              />
            </div>
            <div>
              <p className="text-white text-sm font-bold">Boost to Win</p>
              <p className="text-text-muted text-xs uppercase tracking-wider">
                Buy unlimited extra votes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 group">
            <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
              <Icon
                icon={Crown}
                className="w-5 h-5 text-gold"
              />
            </div>
            <div>
              <p className="text-white text-sm font-bold">VIP Voter</p>
              <p className="text-text-muted text-xs uppercase tracking-wider">
                Get a free event ticket
              </p>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={() => setIsVisible(false)}
          className="absolute top-3 right-3 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-text-muted transition-colors hover:bg-surface-primary hover:text-white"
          aria-label="Dismiss banner"
        >
          <Icon icon={X} className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default VotingInfoBanner;
