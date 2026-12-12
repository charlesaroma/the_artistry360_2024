/* Bulk Add */
import { useEffect, useRef, useState } from "react";
import { FileUp, ImageUp, Check, CircleAlert, X } from "lucide-react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { cn } from "@/utils/cn";
import { HEIC_UNSUPPORTED, IMAGE_ACCEPT, imageToDataUrl, isAcceptedImage, previewOf } from "@/utils/image";
import { matchPhotos, parseContestants, rowsFromPhotos } from "@/utils/contestantList";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Many participants at once. Easiest: name each photo after the person
 * ("Aisha Nakamura.jpg") and drop them all in; the names come from the file
 * names and can be corrected in the preview. Or paste names (one per line,
 * "Name, short bio") or upload a CSV, and the photos pair up by file name or
 * line number ("3.jpg"). Nothing is added until the preview is confirmed.
 */
export default function BulkAddContestants({ isOpen, onClose, onAdd }) {
  const [text, setText] = useState("");
  const [entries, setEntries] = useState([]); // [{ id, file, url }]
  const [names, setNames] = useState({}); // id -> corrected name
  const [rejected, setRejected] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null); // { done, total } while saving
  const nextId = useRef(0);
  const busy = progress !== null;

  const typed = parseContestants(text);
  const files = entries.map((e) => e.file);
  const paired = matchPhotos(typed, files);
  const extra = rowsFromPhotos(paired.unmatched, typed);
  const byFile = new Map(entries.map((e) => [e.file, e]));
  const rows = [
    ...typed.map((r, i) => ({ ...r, entry: byFile.get(paired.matched[i]), editable: false })),
    ...extra.rows.map((r, i) => {
      const entry = byFile.get(extra.photos[i]);
      return { ...r, fullName: names[entry.id] ?? r.fullName, entry, editable: true };
    }),
  ];
  const skipped = extra.skipped;
  const blank = rows.some((r) => !r.fullName.trim());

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
      else if (!seen.has(`${f.name}|${f.size}`)) {
        seen.add(`${f.name}|${f.size}`);
        // iPhone HEIC photos are turned into JPEGs here, where the browser can (see utils/image).
        try {
          fresh.push({ id: nextId.current++, file: f, ...(await previewOf(f, 600)) });
        } catch (err) {
          bad.push(`${f.name} (${err?.message === HEIC_UNSUPPORTED ? "an iPhone HEIC photo this browser can't open: upload it from Safari or save it as a JPG" : "couldn't be read"})`);
        }
      }
    }
    setRejected(bad);
    setEntries((cur) => [...cur, ...fresh]);
  };
  const removeEntry = (entry) => {
    URL.revokeObjectURL(entry.url);
    setEntries((cur) => cur.filter((e) => e.id !== entry.id));
  };
  const readCsv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setText(await file.text());
  };
  const close = () => {
    entries.forEach((e) => URL.revokeObjectURL(e.url));
    setText("");
    setEntries([]);
    setNames({});
    setRejected([]);
    setError("");
    setProgress(null);
    onClose();
  };
  const submit = async () => {
    setError("");
    setProgress({ done: 0, total: rows.length });
    try {
      const out = [];
      for (const [i, r] of rows.entries()) {
        const photo = r.entry ? r.entry.prepared ?? (await imageToDataUrl(r.entry.file, 600)) : "";
        out.push({ fullName: r.fullName.trim(), bio: r.bio, photo });
        setProgress({ done: i + 1, total: rows.length });
      }
      await onAdd(out);
      close();
    } catch (err) {
      setError(err.message);
      setProgress(null);
    }
  };

  const pending = rows.length;
  return (
    <Modal isOpen={isOpen} onClose={close} title="Add many participants" size="lg" dismissable={!busy}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Photos</p>
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles([...e.dataTransfer.files]); }}
            className={cn("flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-5 text-center text-sm text-text-secondary transition-colors hover:border-brand/50", dragging ? "border-brand bg-brand/10" : "border-white/15")}
          >
            <ImageUp className="h-6 w-6" aria-hidden="true" />
            <span className="font-semibold text-text-primary">{entries.length ? "Add more photos" : "Drop photos here, or click to choose"}</span>
            <span className="text-xs text-text-muted">Name each file after the person ("Aisha Nakamura.jpg") and their name is filled in for you. JPG, PNG, WebP or iPhone HEIC, up to 10 MB each.</span>
            <input type="file" multiple accept={IMAGE_ACCEPT} onChange={(e) => { addFiles([...(e.target.files ?? [])]); e.target.value = ""; }} className="sr-only" />
          </label>
        </div>

        <details className="group rounded-2xl border border-white/8 px-4 py-3" open={Boolean(text)}>
          <summary className="cursor-pointer text-sm font-semibold text-text-secondary">Have a list of names or bios instead? (optional)</summary>
          <div className="mt-3 flex flex-col gap-2">
            <label htmlFor="bulk-names" className="sr-only">Names, one per line</label>
            <textarea id="bulk-names" rows={5} value={text} onChange={(e) => setText(e.target.value)} className="input rounded-xl font-mono text-sm" placeholder={"Aisha Nakamura, Actor from Kampala\nBrian Okello, Dancer\nClara Mutesi"} />
            <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
              <span>One per line, with a short bio after a comma. Photos pair up by file name or line number ("3.jpg").</span>
              <label className="btn btn-ghost btn-sm cursor-pointer"><FileUp className="h-4 w-4" aria-hidden="true" /> Upload a CSV<input type="file" accept=".csv,text/csv,text/plain" onChange={readCsv} className="sr-only" /></label>
            </div>
          </div>
        </details>

        {rows.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Check before adding ({rows.length})</p>
            <ul className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
              {rows.map((r, i) => (
                <li key={r.entry?.id ?? `t${i}`} className="relative flex flex-col gap-2 rounded-2xl border border-white/8 bg-surface-elevated p-2">
                  <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface-primary">
                    {r.entry ? <img src={r.entry.url} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-xs text-warning">Photo later</span>}
                  </div>
                  {r.editable ? (
                    <input
                      value={r.fullName}
                      onChange={(e) => setNames((n) => ({ ...n, [r.entry.id]: e.target.value }))}
                      aria-label={`Name for ${r.entry.file.name}`}
                      maxLength={80}
                      disabled={busy}
                      className={cn("input min-h-9 px-2 py-1 text-sm font-semibold", !r.fullName.trim() && "border-danger")}
                    />
                  ) : (
                    <p className="px-1 text-sm font-semibold text-text-primary">{r.fullName}{r.bio && <span className="block text-xs font-normal text-text-muted">{r.bio}</span>}</p>
                  )}
                  {r.entry && <span className="flex items-center gap-1 px-1 text-xs text-success"><Check className="h-3 w-3 shrink-0" aria-hidden="true" /><span className="truncate">{r.entry.file.name}</span></span>}
                  {r.entry && !busy && (
                    <button type="button" onClick={() => removeEntry(r.entry)} aria-label={`Remove ${r.entry.file.name}`} className="absolute right-3 top-3 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/60 text-white hover:bg-danger">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(rejected.length > 0 || skipped.length > 0) && (
          <p className="flex items-start gap-2 text-xs text-warning">
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {rejected.length > 0 && <>Not added: {rejected.join(", ")}. </>}
              {skipped.length > 0 && <>{skipped.length} photo{skipped.length > 1 ? "s" : ""} couldn't be used (rename them after the person): {skipped.map((f) => f.name).join(", ")}.</>}
            </span>
          </p>
        )}
        {blank && <p className="text-xs text-danger">Every participant needs a name.</p>}
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={submit} loading={busy} disabled={!pending || blank} className="flex-1">
            {busy ? `Adding ${progress.done} of ${progress.total}…` : pending ? `Add ${pending} participant${pending > 1 ? "s" : ""}` : "Add participants"}
          </Button>
          <Button variant="ghost" onClick={close} disabled={busy} className="flex-1">Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}
