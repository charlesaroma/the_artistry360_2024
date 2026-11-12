/* Article Card */
import Icon from "@/components/ui/Icon";
import { Link } from "react-router-dom";
import { Calendar, Eye, Pencil, Plus, Tag, Ticket, Trash2 } from "lucide-react";

const TICKET_CHIP = {
  "On sale": ["border-success/20 bg-success-muted text-success", "On sale"],
  Draft: ["border-white/10 bg-white/5 text-text-secondary", "Draft: not shown to visitors"],
  Closed: ["border-warning/20 bg-warning-muted text-warning", "Closed"],
};

// A container, so columns appear by the card's own width (the sidebar changes how much room there is), and the
// status and buttons drop to a second line instead of squeezing the title.
const ArticleCard = ({ article, onEdit, onDelete, ticket = null }) => (
  <div className="@container">
  <div className="group flex flex-wrap items-center gap-x-4 gap-y-3 p-3 bg-surface-elevated/10 hover:bg-white/5 border border-white/5 hover:border-brand/40 rounded-xl transition-all duration-300">
    {/* Thumbnail */}
    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/5 relative">
      <img
        src={article.image}
        alt={article.title}
        className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-500"
      />
    </div>

    {/* Content Info */}
    <div className="min-w-0 flex-1 basis-48 flex flex-col justify-center">
      <div className="flex items-center gap-2 mb-0.5">
        <span className="text-xs font-mono text-brand/80 font-bold bg-brand/5 px-1.5 py-0.5 rounded border border-brand/20 uppercase">
          {article.id}
        </span>
        <h3 className="text-sm font-bold text-text-primary truncate group-hover:text-brand transition-colors">
          {article.title}
        </h3>
      </div>
      <p className="text-xs text-text-muted truncate max-w-md opacity-70">
        {article.excerpt}
      </p>
      {/* Events only: which ticket visitors can buy, or a way to add one. */}
      {article.category === "Event" && (
        ticket ? (
          <span className={`mt-1.5 flex w-fit max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-bold ${TICKET_CHIP[ticket.status]?.[0] ?? TICKET_CHIP.Draft[0]}`}>
            <Ticket className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">Ticket: {ticket.title} · {TICKET_CHIP[ticket.status]?.[1] ?? ticket.status}</span>
          </span>
        ) : (
          <button type="button" onClick={() => onEdit(article)} className="mt-1.5 flex w-fit cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-white/15 px-2 py-0.5 text-xs font-bold text-text-muted transition-colors hover:border-brand/40 hover:text-brand">
            <Plus className="h-3 w-3" aria-hidden="true" /> No ticket · Add one
          </button>
        )
      )}
    </div>

    {/* Metadata Columns */}
    <div className="hidden @3xl:flex flex-col items-start w-32 shrink-0">
      <span className="text-xs text-text-muted uppercase font-black tracking-widest mb-1">
        Category
      </span>
      <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-full border border-white/10">
        <Icon icon={Tag} className="w-3 h-3 text-brand" />
        <span className="text-xs text-text-secondary font-bold uppercase">
          {article.category}
        </span>
      </div>
    </div>

    <div className="hidden @2xl:flex flex-col items-start w-28 shrink-0">
      <span className="text-xs text-text-muted uppercase font-black tracking-widest mb-1">
        Date
      </span>
      <div className="flex items-center gap-1.5 text-text-secondary">
        <Icon icon={Calendar} className="w-3.5 h-3.5 opacity-40" />
        <span className="text-xs font-medium">{article.date}</span>
      </div>
    </div>

    {/* Status Indicator */}
    <div className="flex flex-col items-center w-24 shrink-0">
      <span className="text-xs text-text-muted uppercase font-black tracking-widest mb-1">
        Status
      </span>
      <div
        className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-tighter ${
          article.status === "Published" ? "text-success" : "text-warning"
        }`}
      >
        <div
          className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${
            article.status === "Published"
              ? "bg-success"
              : "bg-warning animate-pulse"
          }`}
        ></div>
        {article.status}
      </div>
    </div>

    {/* Quick Actions */}
    <div className="flex items-center gap-1.5 shrink-0 @xl:ml-4">
      {/* Opens inside the Studio, drafts included; the live page link is there once published. */}
      <Link
        to={`/studio/news/${article.id}/preview`}
        className="p-2 bg-white/5 hover:bg-brand/20 text-text-muted hover:text-brand rounded-lg border border-white/5 hover:border-brand/40 transition-all cursor-pointer"
        title="Preview page"
        aria-label={`Preview ${article.title}`}
      >
        <Icon icon={Eye} className="w-4 h-4" />
      </Link>
      <button
        onClick={() => onEdit(article)}
        className="p-2 bg-white/5 hover:bg-brand/20 text-text-muted hover:text-brand rounded-lg border border-white/5 hover:border-brand/40 transition-all cursor-pointer"
        title="Edit"
      >
        <Icon icon={Pencil} className="w-4 h-4" />
      </button>
      <button
        onClick={() => onDelete(article)}
        className="p-2 bg-white/5 hover:bg-danger/20 text-text-muted hover:text-danger rounded-lg border border-white/5 hover:border-danger/40 transition-all cursor-pointer"
        title="Remove"
      >
        <Icon icon={Trash2} className="w-4 h-4" />
      </button>
    </div>
  </div>
  </div>
);

export default ArticleCard;
