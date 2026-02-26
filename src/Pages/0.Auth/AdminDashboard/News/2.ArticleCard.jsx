import React from "react";
import { Icon } from "@iconify/react";

const ArticleCard = ({ article, onEdit, onDelete }) => (
  <div className="group flex items-center gap-4 p-3 bg-surface-elevated/10 hover:bg-white/5 border border-white/5 hover:border-brand/40 rounded-xl transition-all duration-300">
    {/* Thumbnail */}
    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/5 relative">
      <img
        src={article.image}
        alt={article.title}
        className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 transition-all duration-500"
      />
    </div>

    {/* Content Info */}
    <div className="flex-1 min-w-0 flex flex-col justify-center">
      <div className="flex items-center gap-2 mb-0.5">
        <span className="text-[10px] font-mono text-brand/80 font-bold bg-brand/5 px-1.5 py-0.5 rounded border border-brand/20 uppercase">
          {article.id}
        </span>
        <h3 className="text-sm font-bold text-text-primary truncate group-hover:text-brand transition-colors">
          {article.title}
        </h3>
      </div>
      <p className="text-[11px] text-text-disabled truncate max-w-md opacity-70">
        {article.excerpt}
      </p>
    </div>

    {/* Metadata Columns */}
    <div className="hidden lg:flex flex-col items-start w-32 shrink-0">
      <span className="text-[9px] text-text-disabled uppercase font-black tracking-widest mb-1">
        Category
      </span>
      <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-full border border-white/10">
        <Icon icon="mdi:tag-outline" className="w-3 h-3 text-brand" />
        <span className="text-[10px] text-text-secondary font-bold uppercase">
          {article.category}
        </span>
      </div>
    </div>

    <div className="hidden md:flex flex-col items-start w-28 shrink-0">
      <span className="text-[9px] text-text-disabled uppercase font-black tracking-widest mb-1">
        Date
      </span>
      <div className="flex items-center gap-1.5 text-text-secondary">
        <Icon icon="mdi:calendar-outline" className="w-3.5 h-3.5 opacity-40" />
        <span className="text-[10px] font-medium">{article.date}</span>
      </div>
    </div>

    {/* Status Indicator */}
    <div className="flex flex-col items-center w-24 shrink-0">
      <span className="text-[9px] text-text-disabled uppercase font-black tracking-widest mb-1">
        Status
      </span>
      <div
        className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-tighter ${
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
    <div className="flex items-center gap-1.5 ml-4 shrink-0">
      <button
        onClick={() => onEdit(article)}
        className="p-2 bg-white/5 hover:bg-brand/20 text-text-muted hover:text-brand rounded-lg border border-white/5 hover:border-brand/40 transition-all cursor-pointer"
        title="Edit"
      >
        <Icon icon="mdi:pencil-outline" className="w-4 h-4" />
      </button>
      <button
        onClick={() => onDelete(article)}
        className="p-2 bg-white/5 hover:bg-danger/20 text-text-muted hover:text-danger rounded-lg border border-white/5 hover:border-danger/40 transition-all cursor-pointer"
        title="Remove"
      >
        <Icon icon="mdi:delete-outline" className="w-4 h-4" />
      </button>
    </div>
  </div>
);

export default ArticleCard;
