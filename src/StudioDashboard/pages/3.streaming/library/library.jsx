/* Streaming Library */
import { Suspense, useState } from "react";
import { lazyPage } from "@/utils/lazyPage";
import { useSearchParams } from "react-router-dom";
import { CloudUpload, ListVideo } from "lucide-react";

import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import PageHeader from "@/components/dashboard/PageHeader";
import { useCollection, titlesResource } from "@/store/tanstackStore/queries/admin";
import StreamingStats from "./sections/StreamingStats";

const LibraryPanel = lazyPage(() => import("./sections/library/LibraryPanel"));
// The wizard is the heaviest thing in the Studio; load it on first open.
const UploadWizard = lazyPage(() => import("./sections/upload/UploadWizard"));
const NewSeriesDialog = lazyPage(() => import("./sections/series/NewSeriesDialog"));

/** Films, series, shorts, documentaries and behind the scenes on stream.theartistry360.com (MOU 3D). No classes: those stay on theartistry360.com. */
export default function StreamingLibrary() {
  const [params] = useSearchParams();
  // ?upload=1 (the Overview's Upload video) opens the wizard on arrival.
  const [uploading, setUploading] = useState(() => params.get("upload") === "1");
  const titles = useCollection(titlesResource);
  const [naming, setNaming] = useState(false);
  // { title, tab }: the editor, opened from a row or straight after a new series.
  const [editing, setEditing] = useState(null);

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title="Library" description="Films, series, shorts, documentaries and behind the scenes for stream.theartistry360.com.">
        <Button variant="ghost" onClick={() => setNaming(true)}>
          <ListVideo className="h-4 w-4" aria-hidden="true" /> New series
        </Button>
        <Button onClick={() => setUploading(true)}>
          <CloudUpload className="h-4 w-4" aria-hidden="true" /> Upload video
        </Button>
      </PageHeader>

      {/* Library Stats */}
      <StreamingStats titles={titles.items} />

      <Suspense fallback={<PageLoader className="min-h-60" />}>
        <LibraryPanel titles={titles} onUpload={() => setUploading(true)} editing={editing} onEdit={setEditing} />
      </Suspense>

      {/* New Series: once named, the editor opens on its Episodes tab. */}
      {naming && (
        <Suspense fallback={null}>
          <NewSeriesDialog onClose={() => setNaming(false)} onCreated={(series) => { setNaming(false); setEditing({ title: series, tab: "episodes" }); }} />
        </Suspense>
      )}
      {/* Upload Wizard: loaded and mounted only while open. */}
      {uploading && (
        <Suspense fallback={null}>
          <UploadWizard isOpen onClose={() => setUploading(false)} />
        </Suspense>
      )}
    </div>
  );
}
