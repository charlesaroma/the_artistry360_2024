import { NavLink } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import { ChartLine, CircleCheck, Rocket, Trophy, Users, Zap } from "lucide-react";

const featureChips = [
  { icon: CircleCheck, text: "Custom vote pricing" },
  { icon: CircleCheck, text: "Real-time analytics" },
  { icon: CircleCheck, text: "Shareable link" },
  { icon: CircleCheck, text: "PesaPal payments" },
];

const subIcons = [
  Trophy,
  Users,
  ChartLine,
];

const RunCampaignCTA = () => {
  return (
    <div className="mb-20 relative rounded-3xl overflow-hidden border border-brand/20">
      {/* Background layer */}
      <div className="absolute inset-0 bg-linear-to-br from-brand/10 via-surface-card/80 to-surface-card/60 backdrop-blur-sm pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand/8 rounded-full blur-[80px] pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 p-10 md:p-14">
        {/* ─── Icon Cluster ─── */}
        <div className="shrink-0 flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center shadow-[0_0_40px_color-mix(in_oklab,var(--color-brand)_20%,transparent)]">
            <Icon icon={Zap} className="w-10 h-10 text-brand" />
          </div>
          <div className="flex gap-2">
            {/* A static list; an icon component is not a usable key */}
            {subIcons.map((ic, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-lg bg-surface-card/80 border border-border-default flex items-center justify-center"
              >
                <Icon icon={ic} className="w-4 h-4 text-text-muted" />
              </div>
            ))}
          </div>
        </div>

        {/* ─── Text Content ─── */}
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start mb-3">
            <span className="w-5 h-px bg-brand"></span>
            <p className="text-brand text-xs font-bold uppercase tracking-widest">
              For Organizations
            </p>
          </div>
          <h2 className="text-heading mb-3">
            Run Your Own{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-brand to-brand-300">
              Voting Campaign
            </span>
          </h2>
          <p className="text-text-secondary text-sm leading-relaxed max-w-lg mb-4">
            Beauty pageants, music awards, film festivals, school competitions —
            bring any campaign to life on the Artistry360 platform. Set your own
            vote pricing, manage participants, and share a unique link with your
            audience.
          </p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start text-xs text-text-muted">
            {featureChips.map((item) => (
              <span key={item.text} className="flex items-center gap-1.5">
                <Icon icon={item.icon} className="w-3.5 h-3.5 text-success" />
                {item.text}
              </span>
            ))}
          </div>
        </div>

        {/* ─── CTA Buttons ─── */}
        <div className="shrink-0 flex flex-col gap-3 items-center">
          <NavLink
            to="/organizer/signup"
            className="flex items-center gap-2 px-7 py-3.5 bg-brand hover:bg-brand-light text-surface-primary font-bold rounded-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_color-mix(in_oklab,var(--color-brand)_40%,transparent)] text-sm uppercase tracking-widest whitespace-nowrap"
          >
            <Icon icon={Rocket} className="w-4 h-4" />
            Start Now — Free
          </NavLink>
          <NavLink
            to="/voting-terms"
            className="text-text-muted text-xs hover:text-brand transition-colors underline underline-offset-2 uppercase tracking-widest"
          >
            View Platform Terms
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default RunCampaignCTA;
