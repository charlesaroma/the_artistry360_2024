/* Categories Panel */
import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import * as categoriesApi from "@/services/streaming/categoriesApi";
import { useCollection } from "@/StudioDashboard/lib/useCollection";

const iconBtn = "grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-text-muted transition-colors";

export default function CategoriesPanel({ titles }) {
  const categories = useCollection("streaming-categories", {
    list: categoriesApi.listCategories,
    create: categoriesApi.createCategory,
    update: categoriesApi.updateCategory,
    remove: categoriesApi.deleteCategory,
  });
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState("");
  const [deleting, setDeleting] = useState(null);

  const countFor = (id) => titles.filter((t) => t.categoryIds?.includes(id)).length;

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await categories.create({ name: name.trim() });
    setName("");
  };

  const saveEdit = async () => {
    if (draft.trim()) await categories.update(editing, { name: draft.trim() });
    setEditing(null);
  };

  return (
    <div className="max-w-2xl">
      <form onSubmit={add} className="mb-6 flex gap-3">
        <label className="flex-1">
          <span className="sr-only">New category name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category, e.g. Thriller" className="input" />
        </label>
        <button type="submit" className="btn btn-primary shrink-0" disabled={!name.trim() || categories.isSaving}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add
        </button>
      </form>

      <ul className="divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/5 bg-surface-elevated/40">
        {categories.items.map((c) => (
          <li key={c.id} className="flex min-h-14 items-center gap-3 px-4 py-2">
            {editing === c.id ? (
              <>
                <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveEdit()} aria-label="Category name" className="input flex-1 py-2" />
                <button type="button" onClick={saveEdit} className={`${iconBtn} hover:text-success`} aria-label="Save"><Check className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => setEditing(null)} className={`${iconBtn} hover:text-text-primary`} aria-label="Cancel"><X className="h-4 w-4" aria-hidden="true" /></button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm font-bold text-text-primary">{c.name}</span>
                <span className="text-xs text-text-muted">{countFor(c.id)} titles</span>
                <button type="button" onClick={() => { setEditing(c.id); setDraft(c.name); }} className={`${iconBtn} hover:text-text-primary`} aria-label={`Rename ${c.name}`}><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => setDeleting(c)} className={`${iconBtn} hover:bg-danger-muted hover:text-danger`} aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
              </>
            )}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => { await categories.remove(deleting.id); setDeleting(null); }}
        loading={categories.isRemoving}
        itemName={deleting?.name}
        itemDetail={deleting ? `${countFor(deleting.id)} titles lose this tag` : ""}
      />
    </div>
  );
}
