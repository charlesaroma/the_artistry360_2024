/* Video File Dropzone */
import { useRef, useState } from "react";
import { CloudUpload, LoaderCircle } from "lucide-react";

import { validateVideo } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { VIDEO_EXTENSIONS } from "@/utils/streaming";

export default function FileDropzone({ onFile, busy }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  // Size and type are checked before anything starts uploading.
  const take = (file) => {
    const problem = validateVideo(file);
    setError(problem ?? "");
    if (!problem) onFile(file);
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        // Ignore drops while a file is already being read.
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) take(e.dataTransfer.files?.[0]); }}
        className={cn(
          "flex min-h-72 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed p-8 text-center transition-colors",
          over ? "border-brand bg-brand/5" : "border-white/10 bg-surface-primary/60",
        )}
      >
        <div className="grid h-20 w-20 place-items-center rounded-full bg-brand/10">
          {busy ? <LoaderCircle className="h-9 w-9 animate-spin text-brand" aria-hidden="true" /> : <CloudUpload className="h-9 w-9 text-brand" aria-hidden="true" />}
        </div>
        <div>
          <p className="text-lg font-bold text-text-primary">{busy ? "Reading your video…" : "Drag and drop a video file"}</p>
          <p className="mt-1 text-sm text-text-muted">MP4, MOV, WebM or MKV, up to 20 GB. The upload starts right away while you add the details.</p>
        </div>
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="btn btn-primary">
          Select file
        </button>
        {/* Accept by MIME type and by extension, in case the browser doesn't recognise the file's type. */}
        <input
          ref={inputRef}
          type="file"
          accept={`video/*,${VIDEO_EXTENSIONS}`}
          hidden
          onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }}
        />
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
      <p className="text-xs text-text-muted">
        By uploading you confirm The Artistry360 owns or is licensed to stream this content and has consent from everyone who appears in it (MOU 8.6).
      </p>
    </div>
  );
}
