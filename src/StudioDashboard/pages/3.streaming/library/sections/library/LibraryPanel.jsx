/* Library Panel */
import { Suspense, useMemo, useState } from "react";
import { lazyPage } from "@/utils/lazyPage";
import { Clapperboard } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DataTable from "@/components/dashboard/DataTable";
import { nameOf, useTitleTypes } from "@/StudioDashboard/pages/3.streaming/shared/useTaxonomy";
import PreviewPlayer from "@/StudioDashboard/pages/3.streaming/shared/PreviewPlayer";
import LibraryToolbar from "./LibraryToolbar";
import { libraryColumns } from "./libraryColumns";

// The editor pulls in the whole form stack; load it on first edit only.
const TitleEditor = lazyPage(() => import("../editor/TitleEditor"));

export default function LibraryPanel({ titles, onUpload, editing, onEdit }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [deleting, setDeleting] = useState(null);
  const [previewing, setPreviewing] = useState(null);
  const { data: types = [] } = useTitleTypes();

  // Type and status first, then a text search over title, synopsis, cast and crew.
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return titles.items.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (status !== "all" && t.publishStatus !== status) return false;
      if (!q) return true;
      const people = [...(t.cast ?? []), ...(t.crew ?? [])].map((p) => p.name).join(" ");
      return `${t.title} ${t.synopsis} ${people}`.toLowerCase().includes(q);
    });
  }, [titles.items, search, type, status]);

  const { update } = titles;
  const columns = useMemo(
    () =>
      libraryColumns({
        typeName: (id) => nameOf(types, id),
        onEdit: (t) => onEdit({ title: t, tab: "details" }),
        onPreview: setPreviewing,
        onDelete: setDeleting,
        busy: titles.isSaving,
        onTogglePublish: (t) =>
          // Publishing stamps a release date if there isn't one; unpublishing keeps the date.
          update(t.id, {
            publishStatus: t.publishStatus === "published" ? "draft" : "published",
            releaseAt: t.publishStatus === "published" ? t.releaseAt : t.releaseAt ?? new Date().toISOString(),
          }),
      }),
    [update, types, onEdit, titles.isSaving],
  );

  const handleDelete = async () => {
    await titles.remove(deleting.id);
    setDeleting(null);
  };

  // An empty library gets a call to upload rather than an empty table.
  if (!titles.isLoading && !titles.items.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-white/10 py-20 text-center">
        <Clapperboard className="h-10 w-10 text-text-muted" aria-hidden="true" />
        <p className="text-lg font-bold text-text-primary">Nothing to stream yet</p>
        <p className="max-w-sm text-sm text-text-muted">Upload a film, an episode or a documentary to start the library.</p>
        <button type="button" onClick={onUpload} className="btn btn-primary">Upload video</button>
      </div>
    );
  }

  return (
    <>
      <LibraryToolbar types={types} search={search} onSearch={setSearch} type={type} onType={setType} status={status} onStatus={setStatus} />
      {/* resetKey sends the pager back to page one whenever a filter changes. */}
      <DataTable columns={columns} data={rows} resetKey={`${search}|${type}|${status}`} noun="titles" emptyText="No titles match these filters." />

      {/* Title Editor: keyed by title so switching rows starts fresh. */}
      {editing && (
        <Suspense fallback={null}>
          <TitleEditor key={editing.title.id} title={editing.title} initialTab={editing.tab} onClose={() => onEdit(null)} onSave={titles.update} />
        </Suspense>
      )}
      {previewing && <PreviewPlayer target={previewing} label={previewing.label} onClose={() => setPreviewing(null)} />}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={titles.isRemoving}
        itemName={deleting?.title}
        itemDetail="The video, artwork and viewing history are removed"
      />
    </>
  );
}
