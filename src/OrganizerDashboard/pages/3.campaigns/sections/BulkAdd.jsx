/* Bulk Add */
import { useState } from "react";
import { FileUp, ImageUp, Check, CircleAlert } from "lucide-react";

import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { imageToDataUrl } from "@/utils/image";
import { matchPhotos, parseContestants } from "@/OrganizerDashboard/lib/csv";

/**
 * Many participants at once: paste names (one per line, "Name, short bio"),
 * or upload a CSV; then drop all their photos, which pair up by file name
 * ("Aisha Nakamura.jpg") or line number ("3.jpg"). Nothing is added until
 * the preview is confirmed.
 */
export default function BulkAdd({ isOpen, onClose, onAdd }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rows = parseContestants(text);
  const { matched, unmatched } = matchPhotos(rows, files);

  const readCsv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setText(await file.text());
  };
  const close = () => {
    setText("");
    setFiles([]);
    setError("");
    onClose();
  };
  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      const photos = await Promise.all(matched.map((f) => (f ? imageToDataUrl(f, 600) : "")));
      await onAdd(rows.map((r, i) => ({ ...r, photo: photos[i] })));
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Add many participants" size="lg" dismissable={!busy}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="bulk-names" className="text-xs font-bold uppercase tracking-widest text-text-secondary">Names, one per line</label>
          <textarea id="bulk-names" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="input rounded-xl font-mono text-sm" placeholder={"Aisha Nakamura, Actor from Kampala\nBrian Okello, Dancer\nClara Mutesi"} />
          <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
            <span>Add a short bio after a comma. Copying rows from a spreadsheet works too.</span>
            <label className="btn btn-ghost btn-sm cursor-pointer"><FileUp className="h-4 w-4" aria-hidden="true" /> Upload a CSV<input type="file" accept=".csv,text/csv,text/plain" onChange={readCsv} className="sr-only" /></label>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Photos (optional)</p>
          <label className="flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-white/15 p-4 text-center text-sm text-text-secondary hover:border-brand/50">
            <ImageUp className="h-5 w-5" aria-hidden="true" />
            {files.length ? `${files.length} photos chosen` : "Choose all the photos at once"}
            <span className="text-xs text-text-muted">Name each file after a participant ("Aisha Nakamura.jpg") or their line number ("3.jpg").</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...(e.target.files ?? [])])} className="sr-only" />
          </label>
        </div>

        {rows.length > 0 && (
          <div className="max-h-64 overflow-y-auto rounded-2xl border border-white/8">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface-elevated text-xs uppercase tracking-widest text-text-muted">
                <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">Name</th><th className="px-3 py-2">Photo</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-white/5">
                    <td className="px-3 py-2 font-mono text-xs text-text-muted">{i + 1}</td>
                    <td className="px-3 py-2"><span className="font-semibold text-text-primary">{r.fullName}</span>{r.bio && <span className="block text-xs text-text-muted">{r.bio}</span>}</td>
                    <td className="px-3 py-2 text-xs">{matched[i] ? <span className="flex items-center gap-1 text-success"><Check className="h-3.5 w-3.5" aria-hidden="true" />{matched[i].name}</span> : <span className="text-warning">Add later</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {unmatched.length > 0 && <p className="flex items-center gap-2 text-xs text-warning"><CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />{unmatched.length} photo{unmatched.length > 1 ? "s" : ""} didn't match a name: {unmatched.map((f) => f.name).join(", ")}</p>}
        {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={submit} loading={busy} disabled={!rows.length} className="flex-1">{rows.length ? `Add ${rows.length} participant${rows.length > 1 ? "s" : ""}` : "Add participants"}</Button>
          <Button variant="ghost" onClick={close} disabled={busy} className="flex-1">Cancel</Button>
        </div>
      </div>
    </Modal>
  );
}
