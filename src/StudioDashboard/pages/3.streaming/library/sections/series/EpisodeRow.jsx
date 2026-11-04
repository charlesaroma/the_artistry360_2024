/* Episode Row */
import { useState } from "react";
import { CalendarClock, Pencil, Play, Trash2 } from "lucide-react";

import UploadProgress from "@/StudioDashboard/components/UploadProgress";
import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import PreviewPlayer from "@/StudioDashboard/pages/3.streaming/shared/PreviewPlayer";
import StatusChip from "@/StudioDashboard/pages/3.streaming/shared/StatusChip";
import { formatDateTime, formatDuration } from "@/utils/format";
import { VIDEO_STATUS } from "@/utils/streaming";

const action = "grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors";

/** One episode: still, number and title, length, video state (live while uploading), release. */
export default function EpisodeRow({ titleId, episode, onEdit, onDelete }) {
  const uploads = useUploads();
  const [previewing, setPreviewing] = useState(false);
  const upload = uploads.uploads[episode.id];
  const scheduled = episode.releaseAt && new Date(episode.releaseAt) > new Date();
  // While its video is moving, the row shows live progress in place of the status chip.
  const live = upload && ["uploading", "paused", "processing"].includes(upload.status);

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-surface-card/40 p-3">
      <div className="flex items-center gap-4">
        <span className="w-8 shrink-0 text-center text-lg font-bold tabular-nums text-text-muted">{episode.number}</span>
        <span className="aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-surface-primary">
          {episode.still && <img src={episode.still} alt="" loading="lazy" className="h-full w-full object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-text-primary">{episode.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-text-muted">
            {!live && <StatusChip map={VIDEO_STATUS} value={episode.video?.status ?? "none"} />}
            {episode.video?.duration > 0 && <span>{formatDuration(episode.video.duration)}</span>}
            {scheduled && <span className="inline-flex items-center gap-1 text-info"><CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> {formatDateTime(episode.releaseAt)}</span>}
            {/* Marked intros are what Auto skip intro jumps past on the stream site. */}
            {episode.intro && <span>Intro marked</span>}
          </span>
        </span>
        {!live && episode.video?.status === "ready" && (
          <button type="button" onClick={() => setPreviewing(true)} aria-label={`Preview episode ${episode.number}`} title="Preview" className={`${action} hover:bg-white/8 hover:text-text-primary`}>
            <Play className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={() => onEdit(episode)} aria-label={`Edit episode ${episode.number}`} title="Edit" className={`${action} hover:bg-white/8 hover:text-text-primary`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onDelete(episode)} aria-label={`Delete episode ${episode.number}`} title="Delete" className={`${action} hover:bg-danger-muted hover:text-danger`}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {live && (
        <UploadProgress upload={upload} onPause={() => uploads.pause(episode.id)} onResume={() => uploads.resume(episode.id)} onCancel={() => uploads.cancel(episode.id)} />
      )}
      {previewing && <PreviewPlayer target={{ titleId, episodeId: episode.id }} label={`Episode ${episode.number}: ${episode.title}`} onClose={() => setPreviewing(false)} />}
    </li>
  );
}
