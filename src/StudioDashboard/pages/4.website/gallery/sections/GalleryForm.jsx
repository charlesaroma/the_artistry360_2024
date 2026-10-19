/* Gallery Form */
import { useState } from "react";

import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import PhotoField from "@/StudioDashboard/components/PhotoField";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";
import { useAddOption, useOptionLists } from "@/store/tanstackStore/queries/admin";
import { ALUMNI } from "@/utils/gallery";

const inputClass =
  "w-full bg-surface-primary border border-border-subtle text-text-primary text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-brand transition-colors";
const labelClass =
  "text-text-secondary text-xs font-bold uppercase tracking-widest mb-1";

/** The editable category list; "Alumni" fills the slider on /gallery. */
function CategoryField({ value, onChange }) {
  const { galleryCategories } = useOptionLists();
  const add = useAddOption("galleryCategories");
  const options = [...new Set([...galleryCategories, value].filter(Boolean))].map((c) => ({ value: c, label: c === ALUMNI ? "Alumni (the slider)" : c }));
  return <CreatableSelect label="Category" noun="category" value={value} onChange={onChange} options={options} onCreate={add} />;
}

const GalleryForm = ({ formData, setFormData, onSubmit, submitLabel }) => {
  const [missing, setMissing] = useState(false);
  // A photo is the point of the item: ask for one before saving.
  const submit = (e) => {
    if (!formData.image) {
      e.preventDefault();
      setMissing(true);
      return;
    }
    onSubmit(e);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col">
        <label className={labelClass}>Title</label>
        <input
          className={inputClass}
          value={formData.title}
          onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
          required
          placeholder="e.g. Annual Showcase 2025"
        />
      </div>
      {/* Category and Visibility: hidden items stay in the Studio but leave the public gallery. */}
      <div className="grid grid-cols-2 gap-4">
        <CategoryField value={formData.category} onChange={(category) => setFormData((p) => ({ ...p, category }))} />
        <div className="flex flex-col">
          <label className={labelClass}>Visibility</label>
          <StudioSelect
            value={formData.status}
            onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
          >
            <option value="Visible">Visible</option>
            <option value="Hidden">Hidden</option>
          </StudioSelect>
        </div>
      </div>
      {/* Upload a photo or paste a link; the grid shows it at 3:4, the lightbox full size. */}
      <PhotoField
        label="Photo"
        value={formData.image}
        onChange={(image) => { setFormData((p) => ({ ...p, image })); setMissing(false); }}
        error={missing ? "Upload a photo or paste a link." : undefined}
        aspect="aspect-3/4"
        maxWidth={1600}
        hint="JPG, PNG or WebP up to 10 MB. Portrait photos fill the grid best."
      />
      <button
        type="submit"
        className="w-full bg-brand text-surface-primary py-3 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-brand-light transition-colors cursor-pointer mt-2"
      >
        {submitLabel}
      </button>
    </form>
  );
};

export default GalleryForm;
