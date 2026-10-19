/* News Toolbar */
import Icon from "@/components/ui/Icon";
import { Search } from "lucide-react";

const NewsToolbar = ({
  searchTerm,
  onSearchChange,
  categories,
  filterCategory,
  onFilterChange,
}) => (
  <div className="w-full bg-surface-card border border-border-subtle rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
    <div className="relative w-full sm:w-96">
      <Icon
        icon={Search}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5"
      />
      <input
        type="text"
        placeholder="Search articles..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-brand transition-colors"
      />
    </div>
    {/* Category Filters: the page's list includes All. */}
    <div className="flex gap-2 flex-wrap">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onFilterChange(cat)}
          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer ${filterCategory === cat ? "bg-brand text-surface-primary" : "border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-surface-card"}`}
        >
          {cat}
        </button>
      ))}
    </div>
  </div>
);

export default NewsToolbar;
