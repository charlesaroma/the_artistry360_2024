/* Campaign Status */
import { statusOf } from "./campaignFields";

// Draft is the Studio's choice; upcoming, live and ended follow from the dates
// (and an early close), exactly as /voting decides them.
const STATES = {
  draft: { label: "Draft", chip: "border-white/10 bg-white/5 text-text-secondary" },
  upcoming: { label: "Upcoming", chip: "border-info/20 bg-info-muted text-info" },
  ongoing: { label: "Live", chip: "border-success/20 bg-success-muted text-success" },
  finished: { label: "Ended", chip: "border-border-subtle bg-surface-card text-text-muted" },
};

export default function CampaignStatus({ campaign }) {
  const key = statusOf(campaign);
  const { label, chip } = STATES[key];
  return (
    <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-widest ${chip}`}>
      {key === "ongoing" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" />}
      {label}
    </span>
  );
}
