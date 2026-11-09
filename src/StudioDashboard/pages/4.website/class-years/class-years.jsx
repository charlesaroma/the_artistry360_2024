/* Studio Class Photos */
// The "Class Year Photos" on /classes: one photo per class, oldest first on the site.
import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import { classYearsResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import ClassYearForm from "./sections/ClassYearForm";

export default function StudioClassYears() {
  const classes = useCollection(classYearsResource);
  const [editing, setEditing] = useState(null); // null | "new" | class
  const [deleting, setDeleting] = useState(null);
  const years = classes.items.filter((c) => c.id !== editing?.id).map((c) => c.year);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PageHeader title="Class Photos" description="One photo for each class, shown under “Class Year Photos” on the Classes page, oldest first.">
        <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden="true" /> Add class photo</Button>
      </PageHeader>

      {classes.items.length === 0 ? (
        <p className="rounded-2xl border border-border-default p-10 text-center text-sm text-text-muted">No class photos yet. Add the first one.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.items.map((c) => (
            <article key={c.id} className={cn("overflow-hidden rounded-2xl border border-border-default bg-surface-card/60", c.status === "Hidden" && "opacity-60")}>
              <img src={c.image} alt={`Class of ${c.year}`} className="h-48 w-full object-cover" loading="lazy" />
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-widest text-text-muted">Class of</p>
                  <h3 className="text-xl font-bold tabular-nums text-text-primary">{c.year}</h3>
                  <p className="truncate text-xs text-text-muted">{c.linkText}{c.status === "Hidden" && " · Hidden"}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" disabled={classes.isSaving} onClick={() => classes.update(c.id, { status: c.status === "Visible" ? "Hidden" : "Visible" })} aria-label={c.status === "Visible" ? `Hide ${c.year}` : `Show ${c.year}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40">
                    {c.status === "Visible" ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
                  </button>
                  <button type="button" onClick={() => setEditing(c)} aria-label={`Edit ${c.year}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => setDeleting(c)} aria-label={`Delete ${c.year}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <Modal isOpen onClose={() => setEditing(null)} title={editing === "new" ? "Add class photo" : `Edit class of ${editing.year}`}>
          <ClassYearForm
            initial={editing === "new" ? undefined : editing}
            existingYears={years}
            onCancel={() => setEditing(null)}
            onSave={async (data) => {
              await (editing === "new" ? classes.create(data) : classes.update(editing.id, data));
              setEditing(null);
            }}
          />
        </Modal>
      )}
      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => { await classes.remove(deleting.id); setDeleting(null); }}
        loading={classes.isRemoving}
        itemName={deleting && `Class of ${deleting.year}`}
      />
    </div>
  );
}
