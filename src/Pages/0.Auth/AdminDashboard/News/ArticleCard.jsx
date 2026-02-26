import React from "react";
import { Icon } from "@iconify/react";

const ArticleCard = ({ article, onEdit, onDelete }) => (
  <div className="bg-surface-card border border-border-subtle rounded-2xl overflow-hidden shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col">
    {/* Image */}
    <div className="w-full h-48 overflow-hidden relative">
      {article.image ? (
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <div className="w-full h-full bg-surface-primary flex items-center justify-center">
          <Icon
            icon="mdi:image-outline"
            className="w-12 h-12 text-text-disabled"
          />
        </div>
      )}
      <div className="absolute top-3 left-3 flex gap-2">
        <span className="px-3 py-1 bg-surface-primary/80 backdrop-blur-sm text-text-primary rounded-full text-[10px] font-bold uppercase tracking-widest border border-border-default">
          {article.category}
        </span>
        <span
          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${article.status === "Published" ? "bg-success-muted text-success border border-success/20" : "bg-warning-muted text-warning border border-warning/20"}`}
        >
          {article.status}
        </span>
      </div>
    </div>

    {/* Content */}
    <div className="p-6 flex flex-col flex-1">
      <span className="text-text-muted text-xs mb-2">{article.date}</span>
      <h3 className="text-text-primary font-bold text-lg mb-3 leading-snug">
        {article.title}
      </h3>
      <p className="text-text-secondary text-sm leading-relaxed mb-6 flex-1">
        {article.excerpt}
      </p>
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-border-subtle">
        <button
          onClick={() => onEdit(article)}
          className="text-brand text-xs font-bold uppercase tracking-widest hover:text-brand-light transition-colors cursor-pointer"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(article)}
          className="text-danger text-xs font-bold uppercase tracking-widest hover:text-red-400 transition-colors cursor-pointer"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

export default ArticleCard;
