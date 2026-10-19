/* News Header */
import Icon from "@/components/ui/Icon";
import { Newspaper } from "lucide-react";

const NewsHeader = ({ onNewArticle }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
    <div>
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        News & Events
      </h1>
      <p className="text-text-muted text-sm">
        Manage blog posts, announcements, and event coverage for the public
        audience.
      </p>
    </div>
    {/* Opens the article form empty. */}
    <button
      onClick={onNewArticle}
      className="flex items-center gap-2 bg-brand text-surface-primary px-6 py-3 rounded-xl font-bold text-sm tracking-wide hover:bg-brand-light transition-colors shadow-[0_0_15px_color-mix(in_oklab,var(--color-brand)_30%,transparent)] cursor-pointer"
    >
      <Icon icon={Newspaper} className="w-5 h-5" />
      <span>New Article</span>
    </button>
  </div>
);

export default NewsHeader;
