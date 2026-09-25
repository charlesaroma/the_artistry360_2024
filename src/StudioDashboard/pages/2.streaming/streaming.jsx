/* Studio Streaming */
import { lazy, Suspense, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CloudUpload } from "lucide-react";

import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import * as titlesApi from "@/services/streaming/titlesApi";
import { useCollection } from "@/StudioDashboard/lib/useCollection";
import { cn } from "@/utils/cn";
import StreamingStats from "./sections/StreamingStats";

// Each tab and the upload wizard are separate chunks: the Library loads with
// the module, the rest only when opened.
const LibraryPanel = lazy(() => import("./sections/library/LibraryPanel"));
const LivePanel = lazy(() => import("./sections/live/LivePanel"));
const CatalogPanel = lazy(() => import("./sections/catalog/CatalogPanel"));
const UploadWizard = lazy(() => import("./sections/upload/UploadWizard"));

const TABS = [
  { id: "library", label: "Library" },
  { id: "live", label: "Live Classes" },
  { id: "catalog", label: "Types & Categories" },
];

/**
 * Everything behind stream.theartistry360.com: films, shorts and class
 * replays, live class scheduling, and the video types and categories that
 * organise the catalogue (MOU 3C, 3D).
 */
export default function StudioStreaming() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(() => (TABS.some((t) => t.id === params.get("tab")) ? params.get("tab") : "library"));
  const [uploading, setUploading] = useState(() => params.get("upload") === "1");
  const titles = useCollection("streaming-titles", {
    list: titlesApi.listTitles,
    create: titlesApi.createTitle,
    update: titlesApi.updateTitle,
    remove: titlesApi.deleteTitle,
  });

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-text-primary">Streaming</h1>
          <p className="text-sm text-text-muted">Films, shorts, class replays and live classes for stream.theartistry360.com.</p>
        </div>
        <Button onClick={() => setUploading(true)} className="shrink-0">
          <CloudUpload className="h-4 w-4" aria-hidden="true" /> Upload video
        </Button>
      </div>

      <StreamingStats titles={titles.items} />

      {/* Tabs */}
      <div role="tablist" aria-label="Streaming sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-white/5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative min-h-11 cursor-pointer px-4 text-sm font-bold transition-colors",
              tab === t.id ? "text-brand" : "text-text-muted hover:text-text-primary",
            )}
          >
            {t.label}
            {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
          </button>
        ))}
      </div>

      <Suspense fallback={<PageLoader className="min-h-60" />}>
        {tab === "library" && <LibraryPanel titles={titles} onUpload={() => setUploading(true)} />}
        {tab === "live" && <LivePanel />}
        {tab === "catalog" && <CatalogPanel titles={titles.items} />}
      </Suspense>

      {uploading && (
        <Suspense fallback={null}>
          <UploadWizard isOpen onClose={() => setUploading(false)} />
        </Suspense>
      )}
    </div>
  );
}
