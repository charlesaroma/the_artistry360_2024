/* Home Rows Section */
import { useState } from "react";

import Panel from "@/StudioDashboard/components/Panel";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import OrderList from "./OrderList";
import SaveBar from "./SaveBar";

const BUILT_IN = { trending: "Most viewed titles, ranked", continue: "Member's own progress", new: "Newest published", "tier:free": "Free (ad-supported) titles" };

/** The rows under the hero: show, hide, rename, reorder, or add one per type or category. */
export default function RowsSection({ value, types, categories, onSave }) {
  const [rows, setRows] = useState(value);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(rows) !== JSON.stringify(value);
  const change = (next) => { setRows(next); setSaved(false); };
  const patch = (id, p) => change(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const describe = (source) => {
    if (BUILT_IN[source]) return BUILT_IN[source];
    const [kind, id] = source.split(":");
    const list = kind === "type" ? types : categories;
    return `${kind === "type" ? "Type" : "Category"}: ${list.find((x) => x.id === id)?.name ?? id}`;
  };

  const options = [
    ...types.map((t) => ({ source: `type:${t.id}`, label: `Type · ${t.name}`, name: t.name })),
    ...categories.map((c) => ({ source: `category:${c.id}`, label: `Category · ${c.name}`, name: c.name })),
  ].filter((o) => !rows.some((r) => r.source === o.source));

  const save = async () => {
    setSaving(true);
    await onSave({ rows });
    setSaving(false);
    setSaved(true);
  };

  return (
    <Panel title="Home rows">
      <OrderList
        items={rows}
        getKey={(r) => r.id}
        label={(r) => r.label}
        removable
        onChange={change}
        render={(r) => (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <input type="checkbox" checked={r.enabled} onChange={(e) => patch(r.id, { enabled: e.target.checked })} aria-label={`Show ${r.label}`} className="h-5 w-5 accent-(--color-brand)" />
            <input value={r.label} onChange={(e) => patch(r.id, { label: e.target.value })} aria-label="Row title" className="input min-w-40 flex-1 py-1.5 text-sm" />
            <span className="text-xs text-text-muted">{describe(r.source)}</span>
          </div>
        )}
      />
      {options.length > 0 && (
        <label className="mt-4 flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add row</span>
          <StudioSelect
            wrapperClassName="max-w-sm"
            className="py-2 text-sm"
            value=""
            onChange={(e) => {
              const o = options.find((x) => x.source === e.target.value);
              if (o) change([...rows, { id: `row_${Date.now().toString(36)}`, label: o.name, source: o.source, enabled: true }]);
            }}
          >
            <option value="">Choose a type or category…</option>
            {options.map((o) => <option key={o.source} value={o.source}>{o.label}</option>)}
          </StudioSelect>
        </label>
      )}
      <SaveBar dirty={dirty} saving={saving} saved={saved} onSave={save} label="Save rows" />
    </Panel>
  );
}
