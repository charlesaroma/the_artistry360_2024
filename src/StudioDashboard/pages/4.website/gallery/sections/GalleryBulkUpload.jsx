/* Gallery Bulk Upload */
import { useEffect, useRef, useState } from "react";
import { CircleAlert, ImageUp, X } from "lucide-react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Select from "@/components/dashboard/Select";
import { cn } from "@/utils/cn";
import { HEIC_UNSUPPORTED, IMAGE_ACCEPT, imageToDataUrl, isAcceptedImage, previewOf } from "@/utils/image";
import { nameFromFile } from "@/utils/contestantList";
import { useGalleryBulkUpload } from "@/store/tanstackStore/queries/admin";
import { CategoryField } from "./GalleryForm";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 30;

/**
 * Many gallery photos at once: drop or choose them, check the titles (taken from the file names), pick one
 * category and visibility for the lot, and upload. Each photo is downscaled in the browser like a single upload,
 * then saved in turn; a failed one stays here to try again, the rest are added.
 */
export default function GalleryBulkUpload({ isOpen, onClose }) {
  const [entries, setEntries] = useState([]); // [{ id, file, url, prepared, title }]
  const [category, setCategory] = useState("Events");
  const [status, setStatus] = useState("Visible");
  const [rejected, setRejected] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(null); // { done, total } while uploading
  const [failedNote, setFailedNote] = useState("");
  const nextId = useRef(0);
  const upload = useGalleryBulkUpload();
  const busy = progress !== null;

  // Free the preview thumbnails when the modal closes or unmounts.
  const urls = useRef([]);
  useEffect(() => { urls.current = entries.map((e) => e.url); }, [entries]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const addFiles = async (list) => {
    const bad = [];
    const seen = new Set(entries.map((e) => `${e.file.name}|${e.file.size}`));
    const fresh = [];
    for (const f of list) {
      if (!isAcceptedImage(f)) bad.push(`${f.name} (not a JPG, PNG, WebP or HEIC)`);
      else if (f.size > MAX_BYTES) bad.push(`${f.name} (over 10 MB)`);
      else if (entries.length + fresh.length >= MAX_FILES) bad.push(`${f.name} (${MAX_FILES} photos at a time)`);
      else if (!seen.has(`${f.name}|${f.size}`)) {
        seen.add(`${f.name}|${f.size}`);
        // iPhone HEIC photos are turned into JPEGs here, where the browser can (see utils/image).
        try {
          fresh.push({ id: nextId.current++, file: f, title: nameFromFile(f.name), ...(await previewOf(f, 1600)) });
        } catch (err) {
          bad.push(`${f.name} (${err?.message === HEIC_UNSUPPORTED ? "an iPhone HEIC photo this browser can't open: upload it from Safari or save it as a JPG" : "couldn't be read"})`);
        }
      }
    }
    setRejected(bad);
    setFailedNote("");
    setEntries((cur) => [...cur, ...fresh]);
  };
  const removeEntry = (entry) => {
    URL.revokeObjectURL(entry.url);
    setEntries((cur) => cur.filter((e) => e.id !== entry.id));
  };
  const rename = (id, title) => setEntries((cur) => cur.map((e) => (e.id === id ? { ...e, title } : e)));

  const close = () => {
    entries.forEach((e) => URL.revokeObjectURL(e.url));
    setEntries([]);
    setRejected([]);
    setFailedNote("");
    setProgress(null);
    onClose();
  };

  const blank = entries.some((e) => !e.title.trim());
  const submit = async () => {
    const total = entries.length;
    setFailedNote("");
    setProgress({ done: 0, total });
    // Prepare and save in one pass, so the count moves as each photo lands.
    const rows = [];
    const unreadable = [];
    for (const e of entries) {
      try {
        rows.push({ entry: e, data: { title: e.title.trim(), category, status, image: e.prepared ?? (await imageToDataUrl(e.file, 1600)) } });
      } catch {
        unreadable.push(e);
      }
    }
    const { failed } = await upload.mutateAsync({ rows: rows.map((r) => r.data), onProgress: (done) => setProgress({ done: done + unreadable.length, total }) });
    const left = [...unreadable, ...failed.map((i) => rows[i].entry)];
    setProgress(null);
    if (!left.length) return close();
    // Keep only the ones that didn't make it, to try again.
    const keep = new Set(left.map((e) => e.id));
    entries.filter((e) => !keep.has(e.id)).forEach((e) => URL.revokeObjectURL(e.url));
    setEntries((cur) => cur.filter((e) => keep.has(e.id)));
    setFailedNote(`${left.length} photo${left.length > 1 ? "s" : ""} didn't upload. Check your connection and try again.`);
  };

  const count = entries.length;
  return (
    <Modal isOpen={isOpen} onClose={close} title="Upload many photos" size="lg" dismissable={!busy}>
      <div className="flex flex-col gap-5">
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) addFiles([...e.dataTransfer.files]); }}
          className={cn("flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-5 text-center text-sm text-text-secondary transition-colors hover:border-brand/50", dragging ? "border-brand bg-brand/10" : "border-white/15", busy && "pointer-events-none opacity-60")}
        >
          <ImageUp className="h-6 w-6" aria-hidden="true" />
          <span className="font-semibold text-text-primary">{count ? "Add more photos" : "Drop photos here, or click to choose"}</span>
          <span className="text-xs text-text-muted">Up to {MAX_FILES} at a time. JPG, PNG, WebP or iPhone HEIC, up to 10 MB each. Titles come from the file names; change them below.</span>
          <input type="file" multiple accept={IMAGE_ACCEPT} disabled={busy} onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ""; }} className="sr-only" />
        </label>

        {/* One category and visibility for the whole batch; each photo can be changed later on its own. */}
        <div className="grid grid-cols-2 gap-4">
          <CategoryField value={category} onChange={setCategory} />
          <div className="flex flex-col">
            <label htmlFor="bulk-visibility" className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Visibility</label>
            <Select id="bulk-visibility" value={status} onChange={(e) => setStatus(e.target.value)} disabled={busy}>
              <option value="Visible">Visible</option>
              <option value="Hidden">Hidden</option>
            </Select>
          </div>
        </div>

        {count > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Check the titles ({count})</p>
            <ul className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
              {entries.map((e) => (
                <li key={e.id} className="relative flex flex-col gap-2 rounded-2xl border border-white/8 bg-surface-elevated p-2">
                  <div className="aspect-3/4 overflow-hidden rounded-xl bg-surface-primary">
                    <img src={e.url} alt="" className="h-full w-full object-cover" />
                  </div>
                  <input
                    value={e.title}
                    onChange={(ev) => rename(e.id, ev.target.value)}
                    aria-label={`Title for ${e.file.name}`}
                    maxLength={120}
                    disabled={busy}
                    className={cn("input min-h-9 px-2 py-1 text-sm font-semibold", !e.title.trim() && "border-danger")}
                  />
                  {!busy && (
                    <button type="button" onClick={() => removeEntry(e)} aria-label={`Remove ${e.file.name}`} className="absolute right-3 top-3 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/60 text-white hover:bg-danger">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {rejected.length > 0 && (
          <p className="flex items-start gap-2 text-xs text-warning">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Not added: {rejected.join(", ")}.</span>
          </p>
        )}
        {blank && <p className="text-xs text-danger">Every photo needs a title.</p>}
        {failedNote && <p role="alert" className="text-sm font-semibold text-danger">{failedNote}</p>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={submit} loading={busy} disabled={!count || blank} className="flex-1">
            {busy ? `Uploading ${progress.done} of ${progress.total}…` : count ? `Upload ${count} photo${count > 1 ? "s" : ""}` : "Upload photos"}
          </Button>
          <Button variant="ghost" onClick={close} disabled={busy} className="flex-1">Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}
