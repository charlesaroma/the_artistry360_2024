/* Upload Dock */
import { useState } from "react";
import { ChevronDown, ChevronUp, CloudUpload } from "lucide-react";

import { useUploads } from "@/StudioDashboard/lib/uploads/useUploads";
import UploadProgress from "./UploadProgress";

/**
 * Bottom-right tray listing every transfer in this session. Hidden when there
 * is nothing to show; collapses to one line so it never covers a table.
 */
export default function UploadDock() {
  const { list, pause, resume, cancel, dismiss } = useUploads();
  const [open, setOpen] = useState(true);
  if (!list.length) return null;

  // Anything not finished, failed or cancelled counts as still going.
  const running = list.filter((u) => u.status === "uploading" || u.status === "paused" || u.status === "processing").length;

  return (
    <section
      aria-label="Uploads"
      className="fixed bottom-4 right-4 z-900 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-surface-elevated/95 shadow-2xl backdrop-blur-xl"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-text-primary">
          <CloudUpload className="h-4 w-4 text-brand" aria-hidden="true" />
          {running ? `${running} upload${running > 1 ? "s" : ""} in progress` : "Uploads complete"}
        </span>
        {open ? <ChevronDown className="h-4 w-4 text-text-muted" aria-hidden="true" /> : <ChevronUp className="h-4 w-4 text-text-muted" aria-hidden="true" />}
      </button>
      {/* Every transfer in this session, each with its own controls. */}
      {open && (
        <div className="flex max-h-80 flex-col gap-2 overflow-y-auto border-t border-white/5 p-3">
          {list.map((u) => (
            <UploadProgress
              key={u.id}
              compact
              upload={u}
              onPause={() => pause(u.id)}
              onResume={() => resume(u.id)}
              onCancel={() => cancel(u.id)}
              onDismiss={() => dismiss(u.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
