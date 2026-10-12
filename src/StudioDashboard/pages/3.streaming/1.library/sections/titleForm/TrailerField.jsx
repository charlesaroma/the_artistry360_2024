/* Trailer Field */
// A title's trailer, uploaded like the film: it moves in the Studio-wide
// uploads dock, so closing the form doesn't stop it. Once ready it is what
// the stream site's hero plays (muted, up to its first minute), unless
// autoplay is switched off here.
import { useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CircleCheck, Film, LoaderCircle, RefreshCw, Trash2, TriangleAlert } from "lucide-react";

import { setTitleTrailer, titleQueries, validateVideo } from "@/store/tanstackStore/queries/admin";
import UploadProgress from "@/StudioDashboard/components/UploadProgress";
import { readVideoMeta } from "@/StudioDashboard/lib/media";
import { trailerUploadId } from "@/StudioDashboard/lib/uploads/UploadsContext";
import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import { cn } from "@/utils/cn";
import { formatBytes, formatDuration } from "@/utils/format";
import { VIDEO_EXTENSIONS } from "@/utils/streaming";

const LONG = 180; // seconds: longer still works, but the hero shows only the first minute

export default function TrailerField({ titleId }) {
  const uploads = useUploads();
  const { data: titles = [] } = useQuery(titleQueries.list());
  const title = titles.find((t) => t.id === titleId);
  const trailer = title?.trailer;
  const upload = uploads.uploads[trailerUploadId(titleId)];
  const inputRef = useRef(null);
  const [problem, setProblem] = useState("");
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  // The switch's value while it saves, so it flips on the click itself.
  const [pendingAutoplay, setPendingAutoplay] = useState(null);
  const save = useMutation({
    mutationFn: (patch) => setTitleTrailer(titleId, patch),
    meta: { invalidates: [titleQueries.all()] },
  });

  const take = async (file) => {
    const bad = validateVideo(file);
    setProblem(bad ?? "");
    setNote("");
    if (bad) return;
    const meta = await readVideoMeta(file).catch(() => ({}));
    if (meta.duration > LONG) setNote(`This trailer runs ${formatDuration(meta.duration)}. The hero plays only the first minute, so a short cut works best.`);
    uploads.start({ file, titleId, kind: "trailer", title: title?.title ?? "Title", meta });
  };

  const autoplay = pendingAutoplay ?? trailer?.autoplay !== false;
  const setAutoplay = (on) => {
    setPendingAutoplay(on);
    save.mutate({ autoplay: on }, { onSettled: () => setPendingAutoplay(null) });
  };
  const moving = upload && ["uploading", "paused", "processing"].includes(upload.status);
  const status = moving ? "moving" : trailer?.status ?? "none";
  const picker = (
    <input ref={inputRef} type="file" accept={VIDEO_EXTENSIONS} className="hidden" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
  );

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Trailer</legend>
      <p className="-mt-1 text-xs text-text-muted">The stream site's home page hero plays it muted, up to its first minute. It saves on its own, like the main video.</p>
      {picker}

      {status === "moving" && (
        <UploadProgress
          upload={upload}
          onPause={() => uploads.pause(upload.id)}
          onResume={() => uploads.resume(upload.id)}
          onCancel={() => uploads.cancel(upload.id)}
          onDismiss={() => uploads.dismiss(upload.id)}
        />
      )}

      {(status === "uploading" || status === "processing") && !moving && (
        <p className="flex items-center gap-2 rounded-2xl border border-white/10 bg-surface-card/60 p-4 text-sm text-text-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin text-info" aria-hidden="true" /> The trailer is being prepared for streaming.
        </p>
      )}

      {status === "ready" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-success/20 bg-success/5 p-4 sm:flex-row sm:items-center">
          <span className="flex min-w-0 flex-1 items-center gap-3">
            <CircleCheck className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-text-primary">Trailer ready</span>
              <span className="block truncate text-xs text-text-muted">
                {[trailer.fileName, trailer.duration ? formatDuration(trailer.duration) : null, trailer.size ? formatBytes(trailer.size) : null].filter(Boolean).join(" · ")}
              </span>
            </span>
          </span>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={autoplay} onChange={(e) => setAutoplay(e.target.checked)} className="h-5 w-5 accent-brand" />
            Autoplay in the hero
          </label>
          <span className="flex gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-subtle px-3 text-xs font-bold text-text-primary hover:bg-surface-card">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> Replace
            </button>
            <button type="button" onClick={() => save.mutate({ status: "none" })} disabled={save.isPending} aria-label="Remove trailer" className="grid min-h-11 w-11 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger/10 hover:text-danger">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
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
            {status === "failed" ? <TriangleAlert className="h-5 w-5 text-danger" aria-hidden="true" /> : <Film className="h-5 w-5 text-brand" aria-hidden="true" />}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold text-text-primary">{status === "failed" ? "The trailer didn't finish. Try again." : "Drop the trailer here"}</span>
            <span className="block text-xs text-text-muted">MP4, MOV, WebM or MKV. A short cut, ideally under 2 minutes.</span>
          </span>
          <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-primary px-4 py-2">Upload trailer</button>
        </div>
      )}

      {problem && <p role="alert" className="text-xs font-semibold text-danger">{problem}</p>}
      {note && <p className="text-xs text-warning">{note}</p>}
    </fieldset>
  );
}
