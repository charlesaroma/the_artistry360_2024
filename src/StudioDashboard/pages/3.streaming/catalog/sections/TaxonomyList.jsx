/* Taxonomy List */
import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { cn } from "@/utils/cn";

const iconBtn = "grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-30";

/**
 * Add, rename and delete for a flat list (video types, categories, advisories).
 * `lockInUse` blocks deleting an entry any title still uses; the service enforces it too.
 * `lockLabel` overrides the tooltip on a locked delete button ("move them first" → "remove them first").
 */
export default function TaxonomyList({ title, description, noun, collection, countFor, lockInUse = false, lockLabel, deleteDetail }) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");

  // Run a save and show its error inline; true when it worked, so callers can clear their input.
  const run = async (fn) => {
    setError("");
    try {
      await fn();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (name.trim() && (await run(() => collection.create({ name })))) setName("");
  };

  const saveEdit = async () => {
    // An emptied name cancels the rename rather than saving a blank.
    if (!draft.trim()) return setEditing(null);
    if (await run(() => collection.update(editing, { name: draft }))) setEditing(null);
  };

  const confirmDelete = async () => {
    await run(() => collection.remove(deleting.id));
    setDeleting(null);
  };

  return (
    <section aria-labelledby={`${noun}-heading`} className="flex flex-col">
      <h2 id={`${noun}-heading`} className="text-lg font-bold text-text-primary">{title}</h2>
      <p className="mb-4 text-sm text-text-muted">{description}</p>

      {/* Add Form */}
      <form onSubmit={add} className="mb-4 flex gap-3">
        <label className="flex-1">
          <span className="sr-only">New {noun} name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`New ${noun}`} className="input" />
        </label>
        <button type="submit" className="btn btn-primary shrink-0" disabled={!name.trim() || collection.isSaving}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add
        </button>
      </form>
      {error && <p role="alert" className="mb-3 text-sm font-semibold text-danger">{error}</p>}

      <ul className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/5 bg-surface-elevated/40">
        {collection.items.map((item) => {
          const used = countFor(item.id);
          const locked = lockInUse && used > 0;
          return (
            <li key={item.id} className="flex min-h-14 items-center gap-3 px-4 py-2">
              {/* Renaming: an inline box with Save and Cancel. Otherwise the name, its use count, Rename and Delete. */}
              {editing === item.id ? (
                <>
                  <input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditing(null); }}
                    aria-label={`${noun} name`}
                    className="input flex-1 py-2"
                  />
                  <button type="button" onClick={saveEdit} className={cn(iconBtn, "hover:text-success")} aria-label="Save"><Check className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => setEditing(null)} className={cn(iconBtn, "hover:text-text-primary")} aria-label="Cancel"><X className="h-4 w-4" aria-hidden="true" /></button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-bold text-text-primary">{item.name}</span>
                  <span className="text-xs text-text-muted">{used} {used === 1 ? "title" : "titles"}</span>
                  <button type="button" onClick={() => { setEditing(item.id); setDraft(item.name); setError(""); }} className={cn(iconBtn, "hover:text-text-primary")} aria-label={`Rename ${item.name}`}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    // A locked delete explains itself on hover and to screen readers.
                    disabled={locked}
                    title={locked ? `In use by ${used} ${used === 1 ? "title" : "titles"}; ${lockLabel ?? "move them first"}` : undefined}
                    className={cn(iconBtn, "hover:bg-danger-muted hover:text-danger")}
                    aria-label={locked ? `${item.name} is in use and cannot be deleted` : `Delete ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </li>
          );
        })}
        {!collection.items.length && <li className="px-4 py-6 text-center text-sm text-text-muted">Nothing here yet.</li>}
      </ul>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={collection.isRemoving}
        itemName={deleting?.name}
        itemDetail={deleting ? deleteDetail?.(countFor(deleting.id)) : ""}
      />
    </section>
  );
}
