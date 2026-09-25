import Icon from "@/components/ui/Icon";
import { Search, Upload } from "lucide-react";

/**
 * Talent page search bar and toolbar actions (Export CSV).
 */
const TalentToolbar = ({ globalFilter, onFilterChange, onExportCSV }) => (
  <div className="w-full bg-surface-card border border-border-subtle rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
    <div className="relative w-full sm:w-96">
      <Icon
        icon={Search}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5"
      />
      <input
        type="text"
        placeholder="Search by ID, Alias or Real Name..."
        value={globalFilter}
        onChange={(e) => onFilterChange(e.target.value)}
        className="w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand transition-colors"
      />
    </div>
    <div className="flex gap-3 w-full sm:w-auto">
      <button
        onClick={onExportCSV}
        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-border-subtle rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-card transition-colors text-sm cursor-pointer"
      >
        <Icon icon={Upload} className="w-4 h-4" />
        <span>Export CSV</span>
      </button>
    </div>
  </div>
);

export default TalentToolbar;
