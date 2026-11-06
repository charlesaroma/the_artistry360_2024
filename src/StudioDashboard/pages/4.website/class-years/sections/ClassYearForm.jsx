/* Class Year Form */
import { useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import PhotoField from "@/components/dashboard/PhotoField";

const EMPTY = { year: String(new Date().getFullYear()), linkText: "", image: "", status: "Visible" };

/** One class: its year, the photo, the link text under the year, and whether it shows. */
export default function ClassYearForm({ initial, existingYears, onSave, onCancel }) {
  const [v, setV] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const year = v.year.trim();
    const next = {};
    if (!/^\d{4}$/.test(year)) next.year = "Enter a four-digit year, like 2025.";
    else if (existingYears.includes(year)) next.year = "That class already has a photo. Edit it instead.";
    if (!v.image) next.image = "Upload a photo or paste a link.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await onSave({ ...v, year, linkText: v.linkText.trim() || `Meet our alumni ${year}` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field label="Class year" inputMode="numeric" maxLength={4} value={v.year} onChange={set("year")} error={errors.year} className="max-w-xs" />
      <Field label="Link text" value={v.linkText} onChange={set("linkText")} placeholder={`Meet our alumni ${v.year}`} hint="The line under the year. It links to the gallery. Leave empty for the default." />
      <PhotoField
        label="Class photo"
        value={v.image}
        onChange={(image) => { setV((p) => ({ ...p, image })); setErrors((p) => ({ ...p, image: undefined })); }}
        error={errors.image}
        aspect="aspect-3/2"
        maxWidth={1600}
        hint="JPG, PNG or WebP up to 10 MB. A wide photo (3:2) fits best."
      />
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 accent-(--color-brand)" checked={v.status === "Visible"} onChange={(e) => setV((p) => ({ ...p, status: e.target.checked ? "Visible" : "Hidden" }))} />
        <span className="text-sm text-text-primary">Show on the Classes page</span>
      </label>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Save class photo</Button>
      </div>
    </form>
  );
}
