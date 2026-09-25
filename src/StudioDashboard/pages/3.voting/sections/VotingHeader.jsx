import Icon from "@/components/ui/Icon";
import { Megaphone } from "lucide-react";

const VotingHeader = ({ onCreateCampaign }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
    <div>
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        Manage Voting Events
      </h1>
      <p className="text-text-muted text-sm">
        Create campaigns, assign talent participants, and monitor premium voting
        revenue.
      </p>
    </div>
    <button
      onClick={onCreateCampaign}
      className="flex items-center gap-2 bg-success text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:brightness-110 transition-all shadow-[0_0_15px_color-mix(in_oklab,var(--color-success)_30%,transparent)] cursor-pointer"
    >
      <Icon icon={Megaphone} className="w-5 h-5" />
      <span>Create Campaign</span>
    </button>
  </div>
);

export default VotingHeader;
