/* Reel Tile */
import { Eye, Pencil, Star, Trash2 } from "lucide-react";

import { cn } from "@/utils/cn";
import { REEL_CATEGORIES, toClock } from "./reelSchema";

const iconBtn = "grid h-10 w-10 place-items-center rounded-xl text-text-muted transition-colors hover:bg-white/8";

/** One reel in the Studio: its poster, the scene on its title, status, and actions. */
export default function ReelTile({ reel, filmName, onEdit, onDelete, onToggleFeatured }) {
  const category = REEL_CATEGORIES.find((c) => c.value === reel.category)?.label ?? reel.category;
  const live = reel.status === "published";
  return (
    <article className="flex gap-4 rounded-2xl border border-border-default bg-surface-card/60 p-3">
      <img src={reel.poster} alt="" className="aspect-9/16 w-20 shrink-0 rounded-xl object-cover" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-bold text-text-primary">{reel.title}</h3>
          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-bold", live ? "bg-success/15 text-success" : "bg-white/8 text-text-muted")}>
            {live ? "Published" : "Draft"}
          </span>
        </div>
        <p className="truncate text-xs text-text-secondary">From {filmName}</p>
        <p className="text-xs tabular-nums text-text-muted">
          {toClock(reel.clip.start)}–{toClock(reel.clip.end)} · {reel.duration}s · {category}
        </p>
        <p className="flex items-center gap-1 text-xs text-text-muted">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" /> {reel.views.toLocaleString()} views
        </p>
        <div className="mt-auto flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleFeatured}
            disabled={!live}
            aria-pressed={Boolean(reel.featured)}
            aria-label={reel.featured ? `Stop featuring ${reel.title}` : `Feature ${reel.title} at the top of /reels`}
            title={live ? undefined : "Publish it first"}
            className={cn(iconBtn, reel.featured ? "text-brand" : "hover:text-brand", !live && "opacity-40")}
          >
            <Star className={cn("h-4 w-4", reel.featured && "fill-current")} aria-hidden="true" />
          </button>
          <button type="button" onClick={onEdit} aria-label={`Edit ${reel.title}`} className={cn(iconBtn, "hover:text-text-primary")}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={onDelete} aria-label={`Delete ${reel.title}`} className={cn(iconBtn, "hover:text-danger")}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
