/* Streaming Library */
import { lazy, Suspense, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CloudUpload } from "lucide-react";

import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import * as titlesApi from "@/store/tanstackStore/services/streaming/titlesApi";
import PageHeader from "@/StudioDashboard/components/PageHeader";
import { useCollection } from "@/StudioDashboard/lib/useCollection";
import StreamingStats from "./sections/StreamingStats";

const LibraryPanel = lazy(() => import("./sections/library/LibraryPanel"));
// The wizard is the heaviest thing in the Studio; load it on first open.
const UploadWizard = lazy(() => import("./sections/upload/UploadWizard"));

/** Films, shorts and class replays on stream.theartistry360.com (MOU 3D). */
export default function StreamingLibrary() {
  const [params] = useSearchParams();
  const [uploading, setUploading] = useState(() => params.get("upload") === "1");
  const titles = useCollection("streaming-titles", {
    list: titlesApi.listTitles,
    create: titlesApi.createTitle,
    update: titlesApi.updateTitle,
    remove: titlesApi.deleteTitle,
  });

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader eyebrow="Streaming" title="Library" description="Films, shorts and class replays for stream.theartistry360.com.">
        <Button onClick={() => setUploading(true)}>
          <CloudUpload className="h-4 w-4" aria-hidden="true" /> Upload video
        </Button>
      </PageHeader>

      <StreamingStats titles={titles.items} />

      <Suspense fallback={<PageLoader className="min-h-60" />}>
        <LibraryPanel titles={titles} onUpload={() => setUploading(true)} />
      </Suspense>

      {uploading && (
        <Suspense fallback={null}>
          <UploadWizard isOpen onClose={() => setUploading(false)} />
        </Suspense>
      )}
    </div>
  );
}
