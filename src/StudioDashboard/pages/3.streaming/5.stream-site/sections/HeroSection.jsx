/* Hero Section */
import { useState } from "react";

import Panel from "@/StudioDashboard/components/Panel";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { isLive } from "@/utils/streaming";
import OrderList from "./OrderList";
import SaveBar from "./SaveBar";

/** Which live titles rotate in the home page hero, in order. */
export default function HeroSection({ value, titles, onSave }) {
  const [ids, setIds] = useState(value.featuredIds);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const byId = (id) => titles.find((t) => t.id === id);
  const available = titles.filter((t) => isLive(t) && !ids.includes(t.id));
  const dirty = ids.join() !== value.featuredIds.join();

  const save = async () => {
    setSaving(true);
    await onSave({ hero: { featuredIds: ids } });
    setSaving(false);
    setSaved(true);
  };

  return (
    <Panel title="Home hero">
      <p className="mb-4 text-sm text-text-muted">The first title opens the page; the rest rotate. Use a title with a 16:9 backdrop.</p>
      <OrderList
        items={ids}
        getKey={(id) => id}
        label={(id) => byId(id)?.title ?? id}
        removable
        onChange={(next) => { setIds(next); setSaved(false); }}
        render={(id) => {
          const t = byId(id);
          return (
            <div className="flex items-center gap-3">
              <div className="h-10 w-16 shrink-0 overflow-hidden rounded-md bg-surface-card">{t?.backdrop || t?.poster ? <img src={t.backdrop || t.poster} alt="" className="h-full w-full object-cover" /> : null}</div>
              <span className="truncate text-sm font-semibold text-text-primary">{t?.title ?? "Removed title"}</span>
              {t && !t.backdrop && <span className="shrink-0 text-xs text-warning">No backdrop</span>}
            </div>
          );
        }}
      />
      {available.length > 0 && (
        <label className="mt-4 flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Add</span>
          <StudioSelect wrapperClassName="max-w-sm" className="py-2 text-sm" value="" onChange={(e) => { if (e.target.value) { setIds([...ids, e.target.value]); setSaved(false); } }}>
            <option value="">Choose a published title…</option>
            {available.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </StudioSelect>
        </label>
      )}
      <SaveBar dirty={dirty} saving={saving} saved={saved} onSave={save} label="Save hero" />
    </Panel>
  );
}
