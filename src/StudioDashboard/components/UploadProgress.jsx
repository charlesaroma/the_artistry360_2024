/* Upload Progress */
import { CircleCheck, CircleX, LoaderCircle, Pause, Play, X } from "lucide-react";

import { cn } from "@/utils/cn";
import { formatBytes } from "@/utils/format";

const STATUS_TEXT = {
  uploading: "Uploading",
  paused: "Paused",
  processing: "Processing video",
  ready: "Ready to stream",
  failed: "Failed",
  cancelled: "Cancelled",
};

function eta(u) {
  if (u.status !== "uploading" || !u.speed) return null;
  const s = Math.max(0, Math.round((u.total - u.loaded) / u.speed));
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s left` : `${s}s left`;
}

/**
 * One transfer: bar, numbers and controls. Used by the upload wizard and by
 * the dock, so both always tell the same story.
 */
export default function UploadProgress({ upload, onPause, onResume, onCancel, onDismiss, compact = false }) {
  const pct = upload.total ? Math.floor((upload.loaded / upload.total) * 100) : 0;
  const { status } = upload;
  const moving = status === "uploading" || status === "paused";
  const settled = status === "ready" || status === "failed" || status === "cancelled";

  return (
    <div className={cn("rounded-2xl border border-white/10 bg-surface-card/80", compact ? "p-3" : "p-5")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-text-primary" title={upload.title}>{upload.title}</p>
          <p className="truncate text-xs text-text-muted">{upload.fileName}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {status === "uploading" && (
            <IconButton label="Pause upload" onClick={onPause}><Pause className="h-4 w-4" /></IconButton>
          )}
          {status === "paused" && (
            <IconButton label="Resume upload" onClick={onResume}><Play className="h-4 w-4" /></IconButton>
          )}
          {moving && (
            <IconButton label="Cancel upload" onClick={onCancel} danger><X className="h-4 w-4" /></IconButton>
          )}
          {settled && onDismiss && (
            <IconButton label="Dismiss" onClick={onDismiss}><X className="h-4 w-4" /></IconButton>
          )}
        </div>
      </div>

      {/* Bar */}
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-white/5"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status === "processing" ? undefined : pct}
        aria-label={`${upload.title} upload`}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            status === "failed" || status === "cancelled" ? "bg-danger" : status === "ready" ? "bg-success" : "bg-brand",
            status === "processing" && "w-full animate-pulse bg-info",
          )}
          style={status === "processing" ? undefined : { width: `${pct}%` }}
        />
      </div>

      {/* Numbers */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 text-xs" aria-live="polite">
        <span className={cn("flex items-center gap-1.5 font-bold", status === "ready" ? "text-success" : status === "failed" || status === "cancelled" ? "text-danger" : "text-text-secondary")}>
          {status === "processing" && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          {status === "ready" && <CircleCheck className="h-3.5 w-3.5" aria-hidden="true" />}
          {(status === "failed" || status === "cancelled") && <CircleX className="h-3.5 w-3.5" aria-hidden="true" />}
          {STATUS_TEXT[status]}
          {moving && ` · ${pct}%`}
          {status === "processing" && upload.encoded > 0 && ` · ${upload.encoded}%`}
        </span>
        {moving && (
          <span className="text-text-muted">
            {formatBytes(upload.loaded)} of {formatBytes(upload.total)}
            {status === "uploading" && upload.speed > 0 && ` · ${formatBytes(upload.speed)}/s · ${eta(upload)}`}
          </span>
        )}
        {status === "processing" && !compact && (
          <span className="text-text-muted">Encoding for every screen size. You can keep working.</span>
        )}
        {upload.error && status === "failed" && <span className="text-danger">{upload.error}</span>}
      </div>
    </div>
  );
}

function IconButton({ label, onClick, danger, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors",
        danger ? "hover:bg-danger-muted hover:text-danger" : "hover:bg-white/5 hover:text-text-primary",
      )}
    >
      {children}
    </button>
  );
}
