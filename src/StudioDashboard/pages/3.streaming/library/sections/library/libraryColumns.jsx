/* Library Table Columns */
import { Eye, EyeOff, Pencil, Play, Star, Trash2 } from "lucide-react";

import { formatDuration, formatDateTime } from "@/utils/format";
import { formatUGX } from "@/utils/formatCurrency";
import { ACCESS_TIERS, PPV_STAGES, PUBLISH_STATUS, VIDEO_STATUS, labelOf, ppvStage } from "@/utils/streaming";
import StatusChip from "@/StudioDashboard/pages/3.streaming/shared/StatusChip";
import { seriesSummary } from "../series/seriesSummary";

const action =
  "grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors";

/** What Preview plays for a row: a film's video, or a series' first ready episode. Null when nothing is ready. */
export function previewTarget(t) {
  if (t.format !== "series") return t.video?.status === "ready" ? { titleId: t.id, label: t.title } : null;
  for (const season of t.seasons ?? []) {
    const episode = season.episodes.find((e) => e.video?.status === "ready");
    if (episode) return { titleId: t.id, episodeId: episode.id, label: `${t.title} · S${season.number}:E${episode.number} ${episode.title}` };
  }
  return null;
}

// Column definitions for the library table. Callbacks come from LibraryPanel so the columns stay pure.
export function libraryColumns({ typeName, onEdit, onPreview, onTogglePublish, onDelete, busy = false }) {
  return [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => {
        const t = row.original;
        return (
          <div className="flex min-w-60 items-center gap-3">
            <div className="h-16 w-11 shrink-0 overflow-hidden rounded-md bg-surface-card">
              {t.poster && <img src={t.poster} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-sm font-bold text-text-primary">
                {t.title}
                {t.featured && <Star className="h-3.5 w-3.5 shrink-0 fill-brand text-brand" aria-label="Featured" />}
              </p>
              {/* Type and year, then seasons and episodes for a series or the running time for a film. */}
              <p className="text-xs text-text-muted">
                {typeName(t.type)} · {t.releaseYear} · {t.format === "series" ? seriesSummary(t).text.split(" · ").slice(0, 2).join(" · ") : formatDuration(t.video?.duration)}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: "video",
      // A series sorts and shows by the combined state of its episodes.
      accessorFn: (t) => (t.format === "series" ? seriesSummary(t).status : t.video?.status ?? "none"),
      header: "Video",
      cell: ({ getValue, row }) => (
        <div className="flex flex-col gap-1">
          <StatusChip map={VIDEO_STATUS} value={getValue()} />
          {row.original.format === "series" && <span className="text-xs text-text-muted">{seriesSummary(row.original).ready} of {seriesSummary(row.original).total} episodes ready</span>}
        </div>
      ),
    },
    {
      accessorKey: "publishStatus",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <StatusChip map={PUBLISH_STATUS} value={row.original.publishStatus} />
          {row.original.publishStatus === "scheduled" && (
            <span className="text-xs text-text-muted">{formatDateTime(row.original.releaseAt)}</span>
          )}
        </div>
      ),
    },
    {
      id: "access",
      accessorFn: (t) => t.access?.tier,
      header: "Access",
      cell: ({ row }) => {
        const access = row.original.access ?? {};
        const { tier } = access;
        const now = tier === "ppv" ? ppvStage(access) : null;
        return (
          <span className="flex flex-col whitespace-nowrap text-sm text-text-secondary">
            {/* Pay-per-view shows the price right now and its stage; other tiers show their short name. */}
            {tier === "ppv" ? formatUGX(now.priceUGX) : labelOf(ACCESS_TIERS, tier).replace(" (ad-supported)", "")}
            {access.ppv && <span className="text-xs text-text-muted">{PPV_STAGES[now.stage].label}</span>}
          </span>
        );
      },
    },
    {
      accessorKey: "views",
      header: "Views",
      meta: { cellClass: "text-sm tabular-nums text-text-secondary" },
      cell: ({ getValue }) => (getValue() ?? 0).toLocaleString(),
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      meta: { headerClass: "text-right text-text-muted", cellClass: "text-right" },
      cell: ({ row }) => {
        const t = row.original;
        const live = t.publishStatus === "published";
        const preview = previewTarget(t);
        return (
          <div className="flex items-center justify-end gap-1">
            {/* Preview: watch what was uploaded. Shown once something is ready to play. */}
            {preview && (
              <button type="button" onClick={() => onPreview(preview)} className={`${action} hover:bg-surface-card hover:text-text-primary`} aria-label={`Preview ${t.title}`} title="Preview">
                <Play className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button type="button" onClick={() => onEdit(t)} className={`${action} hover:bg-surface-card hover:text-text-primary`} aria-label={`Edit ${t.title}`} title="Edit">
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => onTogglePublish(t)} disabled={busy} className={`${action} hover:bg-brand/10 hover:text-brand disabled:cursor-not-allowed disabled:opacity-40`} aria-label={live ? `Unpublish ${t.title}` : `Publish ${t.title}`} title={live ? "Unpublish" : "Publish"}>
              {live ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => onDelete(t)} className={`${action} hover:bg-danger-muted hover:text-danger`} aria-label={`Delete ${t.title}`} title="Delete">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      },
    },
  ];
}
