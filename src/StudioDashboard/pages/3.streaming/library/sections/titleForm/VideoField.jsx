/* Video Field */
// One of a title's two uploads, on its Media step/tab:
//   kind "video"   the film itself (a series keeps one per episode instead)
//   kind "trailer" what the stream site's hero plays, muted, up to a minute
// Both move in the Studio-wide uploads dock, so closing the form doesn't stop
// them, and both save on their own as each step lands.
import { useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CircleCheck, Clapperboard, Film, LoaderCircle, Play, RefreshCw, Trash2, TriangleAlert } from "lucide-react";

import { setTitleTrailer, setTitleVideo, titleQueries, validateVideo } from "@/store/tanstackStore/queries/admin";
import UploadProgress from "@/StudioDashboard/components/UploadProgress";
import PreviewPlayer from "@/StudioDashboard/pages/3.streaming/shared/PreviewPlayer";
import { readVideoMeta } from "@/StudioDashboard/lib/media";
import { trailerUploadId } from "@/StudioDashboard/lib/uploads/UploadsContext";
import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import { cn } from "@/utils/cn";
import { formatBytes, formatDuration } from "@/utils/format";
import { VIDEO_EXTENSIONS } from "@/utils/streaming";

const LONG_TRAILER = 180; // seconds: longer still works, but the hero shows only the first minute

const KINDS = {
  video: {
    legend: "Video",
    about: "The film itself, as members watch it. It saves on its own as the upload lands.",
    ready: "Video ready",
    drop: "Drop the video here",
    formats: "MP4, MOV, WebM or MKV, up to 20 GB.",
    button: "Upload video",
    icon: Clapperboard,
    uploadId: (id) => id,
    read: (t) => t?.video,
    write: setTitleVideo,
    removable: false,
  },
  trailer: {
    legend: "Trailer",
    about: "The stream site's home page hero plays it muted, up to its first minute. It saves on its own, like the main video.",
    ready: "Trailer ready",
    drop: "Drop the trailer here",
    formats: "MP4, MOV, WebM or MKV. A short cut, ideally under 2 minutes.",
    button: "Upload trailer",
    icon: Film,
    uploadId: trailerUploadId,
    read: (t) => t?.trailer,
    write: setTitleTrailer,
    removable: true,
  },
};

export default function VideoField({ titleId, kind }) {
  const k = KINDS[kind];
  const uploads = useUploads();
  const { data: titles = [] } = useQuery(titleQueries.list());
  const title = titles.find((t) => t.id === titleId);
  const media = k.read(title);
  const upload = uploads.uploads[k.uploadId(titleId)];
  const inputRef = useRef(null);
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  // The autoplay switch's value while it saves, so it flips on the click itself.
  const [pendingAutoplay, setPendingAutoplay] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const save = useMutation({
    mutationFn: (patch) => k.write(titleId, patch),
    meta: { invalidates: [titleQueries.all()], success: "Saved" },
  });

  // A series has no video of its own: each episode carries one.
  if (kind === "video" && title?.format === "series") {
    return (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Video</legend>
        <p className="rounded-2xl border border-white/10 bg-surface-card/60 p-4 text-sm text-text-secondary">A series has a video per episode. Upload and replace them in the Episodes tab.</p>
      </fieldset>
    );
  }

  const live = title?.publishStatus === "published";
  const take = async (file) => {
    const bad = validateVideo(file);
    setProblem(bad ?? "");
    setNote("");
    if (bad) return;
    // Replacing a published film takes it off the stream site until the new
    // file is ready; say so before it happens.
    if (kind === "video" && media?.status === "ready" && live && !window.confirm(`Replace the video of "${title.title}"? It leaves the stream site until the new file has finished processing.`)) return;
    const meta = await readVideoMeta(file).catch(() => ({}));
    if (kind === "trailer" && meta.duration > LONG_TRAILER) setNote(`This trailer runs ${formatDuration(meta.duration)}. The hero plays only the first minute, so a short cut works best.`);
    uploads.start({ file, titleId, kind, title: title?.title ?? "Title", meta });
  };

  const autoplay = pendingAutoplay ?? media?.autoplay !== false;
  const setAutoplay = (on) => {
    setPendingAutoplay(on);
    save.mutate({ autoplay: on }, { onSettled: () => setPendingAutoplay(null) });
  };
  const moving = upload && ["uploading", "paused", "processing"].includes(upload.status);
  const status = moving ? "moving" : media?.status ?? "none";
  const Icon = k.icon;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">{k.legend}</legend>
      <p className="-mt-1 text-xs text-text-muted">{k.about}</p>
      <input ref={inputRef} type="file" accept={VIDEO_EXTENSIONS} className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />

      {status === "moving" && (
        <UploadProgress
          upload={upload}
          onPause={() => uploads.pause(upload.id)}
          onResume={() => uploads.resume(upload.id)}
          onCancel={() => uploads.cancel(upload.id)}
          onDismiss={() => uploads.dismiss(upload.id)}
        />
      )}

      {(status === "uploading" || status === "processing") && (
        <p className="flex items-center gap-2 rounded-2xl border border-white/10 bg-surface-card/60 p-4 text-sm text-text-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-info" aria-hidden="true" /> {status === "uploading" ? "Uploading…" : "Being prepared for streaming."}
          {media?.fileName && <span className="truncate text-xs text-text-muted">{media.fileName}</span>}
        </p>
      )}

      {status === "ready" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-success/20 bg-success/5 p-4 sm:flex-row sm:items-center">
          <span className="flex min-w-0 flex-1 items-center gap-3">
            <CircleCheck className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-text-primary">{k.ready}</span>
              <span className="block truncate text-xs text-text-muted">
                {[media.fileName, media.duration ? formatDuration(media.duration) : null, media.size ? formatBytes(media.size) : null, media.height ? `${media.height}p` : null].filter(Boolean).join(" · ")}
              </span>
            </span>
          </span>
          {kind === "trailer" && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-secondary">
              <input type="checkbox" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} className="h-5 w-5 accent-brand" />
              Autoplay in the hero
            </label>
          )}
          <span className="flex gap-2">
            <button type="button" onClick={() => setPreviewing(true)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card">
              <Play className="h-4 w-4" aria-hidden="true" /> Preview
            </button>
            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Replace
            </button>
            {k.removable && (
              <button type="button" onClick={() => save.mutate({ status: "none" })} disabled={save.isPending} aria-label={`Remove ${kind}`} className="grid min-h-11 w-11 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger/10 hover:text-danger">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </span>
        </div>
      )}

      {(status === "none" || status === "failed") && (
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}
          className={cn("flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center sm:flex-row sm:text-left", over ? "border-brand bg-brand/5" : "border-white/10 bg-surface-primary/60")}
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/10">
            {status === "failed" ? <TriangleAlert className="h-5 w-5 text-danger" aria-hidden="true" /> : <Icon className="h-5 w-5 text-brand" aria-hidden="true" />}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold text-text-primary">{status === "failed" ? `The ${kind} didn't finish. Try again.` : k.drop}</span>
            <span className="block text-xs text-text-muted">{k.formats}</span>
          </span>
          <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-primary px-4 py-2">{k.button}</button>
        </div>
      )}

      {problem && <p role="alert" className="text-xs font-semibold text-danger">{problem}</p>}
      {note && <p className="text-xs text-warning">{note}</p>}
      {previewing && (
        <PreviewPlayer
          target={kind === "trailer" ? { url: media.playbackUrl } : { titleId }}
          label={`${title?.title ?? "Title"}${kind === "trailer" ? " · trailer" : ""}`}
          onClose={() => setPreviewing(false)}
        />
      )}
    </fieldset>
  );
}
