/* Billing Periods Panel */
// The options in a plan's "Billed" dropdown: add, rename, change the length or
// switch off. A period a plan uses is switched off, never deleted.
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Panel from "@/StudioDashboard/components/Panel";

const EMPTY = { name: "", days: "30" };

export default function BillingPeriodsPanel({ periods, plans, readOnly = false }) {
  const [editing, setEditing] = useState(null); // null | "new" | period
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const usedBy = (id) => plans.filter((p) => p.interval === id).length;

  const open = (p) => { setEditing(p); setForm(p === "new" ? EMPTY : { name: p.name, days: String(p.days) }); setError(""); };
  const save = async () => {
    if (periods.isSaving) return;
    const name = form.name.trim();
    const days = Number(form.days);
    if (!name) return setError("Name the period.");
    if (!Number.isInteger(days) || days < 1 || days > 366) return setError("Days must be a whole number from 1 to 366.");
    if (periods.items.some((p) => p.id !== editing?.id && p.name.toLowerCase() === name.toLowerCase())) return setError("That name is already used.");
    try {
      await (editing === "new" ? periods.create({ name, days, active: true }) : periods.update(editing.id, { name, days }));
      setEditing(null);
    } catch (e) {
      setError(e?.message || "Could not save.");
    }
  };
  const toggle = (p) => periods.update(p.id, { active: !p.active }).catch((e) => setError(e?.message || "Could not save."));
  const remove = (p) => periods.remove(p.id).catch((e) => setError(e?.message || "Could not delete."));

  return (
    <Panel title="Billing periods" action={readOnly ? undefined : <Button variant="ghost" onClick={() => open("new")}><Plus className="h-4 w-4" aria-hidden="true" /> Add</Button>}>
      <ul className="flex flex-col divide-y divide-white/5">
        {periods.items.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${p.active ? "text-text-primary" : "text-text-muted line-through"}`}>{p.name}</p>
              <p className="text-xs text-text-muted">{p.days} days · used by {usedBy(p.id)} plan{usedBy(p.id) === 1 ? "" : "s"}</p>
            </div>
            {!readOnly && (
            <>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs text-text-secondary">
              <input type="checkbox" className="h-4 w-4 accent-(--color-brand)" checked={p.active} onChange={() => toggle(p)} /> On
            </label>
            <button type="button" onClick={() => open(p)} aria-label={`Edit ${p.name}`} className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
            <button
              type="button"
              onClick={() => remove(p)}
              disabled={usedBy(p.id) > 0}
              title={usedBy(p.id) > 0 ? "Used by a plan: switch it off instead" : undefined}
              aria-label={`Delete ${p.name}`}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-30"
            ><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </>
            )}
          </li>
        ))}
      </ul>

      {editing && (
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-border-default p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Weekly" />
            <Field label="Length (days)" type="number" inputMode="numeric" value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} hint="How long one payment lasts." />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={periods.isSaving}>Cancel</Button>
            <Button onClick={save} loading={periods.isSaving}>Save period</Button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p>}
      <p className="mt-4 text-xs text-text-muted">
        {readOnly
          ? "These are the billing options plans can use today. Adding a weekly period, renaming or changing a length arrives with the next server update; this list becomes editable then."
          : "A new length applies to new payments only. Members already subscribed keep the days they paid for."}
      </p>
    </Panel>
  );
}
