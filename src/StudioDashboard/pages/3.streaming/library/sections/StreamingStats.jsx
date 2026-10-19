/* Streaming Stats */
import { Clapperboard, Clock, Eye, LoaderCircle } from "lucide-react";

import { formatDuration } from "@/utils/format";
import { isLive } from "@/utils/streaming";

// Headline figures for the whole library, from the titles already loaded.
export default function StreamingStats({ titles }) {
  const live = titles.filter((t) => isLive(t)).length;
  const inPipeline = titles.filter((t) => ["uploading", "processing"].includes(t.video?.status)).length;
  const runtime = titles.reduce((sum, t) => sum + (t.video?.duration ?? 0), 0);
  const views = titles.reduce((sum, t) => sum + (t.views ?? 0), 0);

  const stats = [
    { label: "Titles", value: `${titles.length}`, detail: `${live} live on the stream site`, icon: Clapperboard, tone: "text-brand" },
    { label: "In the pipeline", value: `${inPipeline}`, detail: "uploading or processing", icon: LoaderCircle, tone: "text-info" },
    { label: "Library runtime", value: formatDuration(runtime), detail: "hours : minutes : seconds", icon: Clock, tone: "text-warning" },
    { label: "Total views", value: views.toLocaleString(), detail: "all titles", icon: Eye, tone: "text-success" },
  ];

  return (
    <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, detail, icon: Glyph, tone }) => (
        <div key={label} className="rounded-2xl border border-white/5 bg-surface-elevated/40 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-text-muted">{label}</span>
            <Glyph className={`h-5 w-5 ${tone}`} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-text-primary">{value}</p>
          <p className="mt-1 text-xs text-text-muted">{detail}</p>
        </div>
      ))}
    </div>
  );
}
