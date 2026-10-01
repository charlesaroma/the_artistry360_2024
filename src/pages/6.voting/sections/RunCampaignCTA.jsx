/* Run A Campaign CTA */
import { NavLink } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const RunCampaignCTA = () => (
  <div className="relative mb-20 overflow-hidden rounded-3xl border border-brand/20">
    <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-brand/10 via-surface-card/80 to-surface-card/60" />
    <div className="pointer-events-none absolute right-0 top-0 h-[300px] w-[300px] rounded-full bg-brand/8 blur-[80px]" />

    <div className="relative flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between md:p-12">
      <div className="max-w-xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand">For organisers</p>
        <h2 className="text-heading mb-2">Run your own voting campaign</h2>
        <p className="text-sm leading-relaxed text-text-secondary">
          Pageants, awards, festivals and school contests. Send us a request and our team sets the campaign up with you.
        </p>
      </div>
      <NavLink
        to="/organizer/signup"
        className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-brand px-7 text-sm font-bold text-surface-primary transition-colors hover:bg-brand-light"
      >
        Request a campaign <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </NavLink>
    </div>
  </div>
);

export default RunCampaignCTA;
