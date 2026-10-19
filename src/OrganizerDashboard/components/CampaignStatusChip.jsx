/* Campaign Status Chip */
import { STATES, stateOf } from "@/OrganizerDashboard/lib/campaignState";

export default function CampaignStatusChip({ campaign }) {
  const s = STATES[stateOf(campaign)];
  return <span className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest ${s.chip}`}>{s.label}</span>;
}
