/* Contestants Panel */
// A campaign's contestants: exactly who appears on its /voting leaderboard.
import { useState } from "react";
import { ListPlus, Plus, Trash2, User } from "lucide-react";

import Field from "@/components/ui/Field";
import BulkAdd from "@/components/dashboard/BulkAddContestants";
import PhotoField from "@/components/dashboard/PhotoField";
import { nameFromFile } from "@/utils/contestantList";
import { useContestants } from "@/store/tanstackStore/queries/admin";

const blank = { fullName: "", photo: "", bio: "" };

export default function ContestantsPanel({ campaignId }) {
  const contestants = useContestants(campaignId);
  const [adding, setAdding] = useState(false);
  const [bulk, setBulk] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");

  // Run a change and show its error in the panel; true when it worked.
  const run = async (action) => {
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const add = async (e) => {
    e.preventDefault();
    if (await run(() => contestants.create({ campaignId, ...form }))) {
      setForm(blank);
      setAdding(false);
    }
  };

  return (
    <section aria-labelledby="contestants-heading" className="rounded-2xl border border-border-subtle">
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <h3 id="contestants-heading" className="text-sm font-bold text-text-primary">Contestants ({contestants.items.length})</h3>
        {!adding && (
          <div className="flex gap-1">
            <button type="button" onClick={() => setBulk(true)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand/10">
              <ListPlus className="h-4 w-4" aria-hidden="true" /> Add many
            </button>
            <button type="button" onClick={() => setAdding(true)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand hover:bg-brand/10">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add
            </button>
          </div>
        )}
      </div>

      {error && <p role="alert" className="m-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {/* Add Form: replaces the Add button until saved or cancelled. */}
      {adding && (
        <form onSubmit={add} className="flex flex-col gap-4 border-b border-border-subtle p-4">
          <Field label="Full name" input={{ value: form.fullName, onChange: (e) => setForm((f) => ({ ...f, fullName: e.target.value })) }} hint="Public: voting shows full names." />
          <PhotoField label="Photo" value={form.photo} onChange={(photo, fileName) => setForm((f) => ({ ...f, photo, fullName: f.fullName.trim() || !fileName ? f.fullName : nameFromFile(fileName) }))} aspect="aspect-[4/5]" maxWidth={600} hint="If the name is empty, it is taken from the photo's file name." />
          <Field label="Short bio (optional)" as="textarea" rows={2} input={{ value: form.bio, onChange: (e) => setForm((f) => ({ ...f, bio: e.target.value })) }} />
          <div className="flex gap-2">
            <button type="submit" disabled={contestants.busy} className="min-h-11 flex-1 cursor-pointer rounded-xl bg-brand text-sm font-bold text-surface-primary hover:bg-brand-light disabled:cursor-wait disabled:opacity-60">Add contestant</button>
            <button type="button" onClick={() => { setAdding(false); setForm(blank); setError(""); }} className="min-h-11 flex-1 cursor-pointer rounded-xl border border-border-subtle text-sm font-bold text-text-secondary hover:bg-surface-card">Cancel</button>
          </div>
        </form>
      )}

      {/* Contestant List: numbered in the order they were added. */}
      {contestants.isLoading ? (
        <p className="p-4 text-sm text-text-muted">Loading…</p>
      ) : contestants.items.length === 0 ? (
        <p className="p-4 text-sm text-text-muted">No contestants yet. A campaign needs at least 2 before it can be published.</p>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {contestants.items.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <span className="w-7 shrink-0 font-mono text-xs font-bold text-text-muted">#{c.number}</span>
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-border-subtle bg-surface-card">
                {c.photo ? <img src={c.photo} alt="" className="h-full w-full object-cover" /> : <User className="h-4 w-4 text-text-muted" aria-hidden="true" />}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-primary">{c.fullName}</span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-text-secondary">{c.votes.toLocaleString()} votes</span>
              <button
                type="button"
                onClick={() => run(() => contestants.remove(c.id))}
                disabled={contestants.busy}
                aria-label={`Remove ${c.fullName}`}
                // The service refuses to remove a contestant with votes; the tooltip says why first.
                title={c.votes > 0 ? "Contestants with votes can't be removed" : undefined}
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger/10 hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <BulkAdd isOpen={bulk} onClose={() => setBulk(false)} onAdd={(rows) => contestants.createMany(rows.map((r) => ({ campaignId, ...r })))} />
    </section>
  );
}
