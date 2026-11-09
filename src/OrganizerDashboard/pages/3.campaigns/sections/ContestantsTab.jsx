/* Participants Tab */
import { useState } from "react";
import { ImageOff, ListPlus, Plus } from "lucide-react";

import BulkAdd from "@/components/dashboard/BulkAddContestants";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Button from "@/components/ui/Button";
import PageLoader from "@/components/ui/PageLoader";
import { useMyContestants } from "@/store/tanstackStore/queries/organizer";
import ContestantCard from "./ContestantCard";
import ContestantForm from "./ContestantForm";

/**
 * Everyone on the ballot, in ballot order. Add one or many, fix a photo or
 * a name, reorder the numbers, remove someone without votes.
 */
export default function ContestantsTab({ campaign }) {
  const list = useMyContestants(campaign.id);
  const [editing, setEditing] = useState(null); // {} to add, a contestant to edit
  const [bulk, setBulk] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState("");
  const missing = list.items.filter((p) => !p.photo).length;

  const run = async (action) => {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  };

  if (list.isLoading) return <PageLoader className="min-h-60" />;

  return (
    <section aria-labelledby="participants-title" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="participants-title" className="text-subheading font-bold">Participants ({list.items.length})</h2>
          <p className="mt-1 text-sm text-text-muted">Manage everyone on the ballot. Their number is their place in voting; names and photos are public.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => setBulk(true)} className="btn-sm"><ListPlus className="h-4 w-4" aria-hidden="true" /> Add many</Button>
          <Button onClick={() => setEditing({})} className="btn-sm"><Plus className="h-4 w-4" aria-hidden="true" /> Add participant</Button>
        </div>
      </div>

      {missing > 0 && (
        <p className="flex items-center gap-2 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">
          <ImageOff className="h-4 w-4 shrink-0" aria-hidden="true" /> {missing} participant{missing > 1 ? "s need" : " needs"} a photo before the campaign can be published.
        </p>
      )}
      {error && <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {list.items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 p-10 text-center">
          <p className="font-bold">No participants yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">Add participants one by one, or paste the whole list with "Add many" and drop in their photos.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {list.items.map((p, i) => (
            <ContestantCard
              key={p.id}
              contestant={p}
              first={i === 0}
              last={i === list.items.length - 1}
              busy={list.busy}
              onEdit={() => setEditing(p)}
              onMove={(step) => run(() => list.move(p.id, step))}
              onRemove={() => setRemoving(p)}
            />
          ))}
        </ul>
      )}

      {editing && (
        <ContestantForm
          key={editing.id ?? "new"}
          isOpen
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(data) => (editing.id ? list.update(editing.id, data) : list.add([data]))}
        />
      )}
      <BulkAdd isOpen={bulk} onClose={() => setBulk(false)} onAdd={list.add} />
      <ConfirmDialog
        isOpen={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={() => run(async () => { await list.remove(removing.id); setRemoving(null); })}
        title="Remove participant"
        itemName={removing?.fullName}
        confirmLabel="Remove"
        loading={list.busy}
      />
    </section>
  );
}
