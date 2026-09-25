import Icon from "@/components/ui/Icon";
import { UserPlus } from "lucide-react";

/**
 * Talent page header: title, subtitle, and "Add New Talent" CTA button.
 */
const TalentHeader = ({ onAdd }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
    <div>
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        Manage Talent
      </h1>
      <p className="text-text-muted text-sm">
        View and manage actor profiles, privacy settings, and agency roster
        status.
      </p>
    </div>
    <button
      onClick={onAdd}
      className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] cursor-pointer"
    >
      <Icon icon={UserPlus} className="w-5 h-5" />
      <span>Add New Talent</span>
    </button>
  </div>
);

export default TalentHeader;
