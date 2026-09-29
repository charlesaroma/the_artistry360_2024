/* Title Details Fields */
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";
import { AGE_RATINGS, LANGUAGES } from "@/utils/streaming";
import { useCategories, useTitleTypes } from "@/StudioDashboard/pages/3.streaming/6.shared/useTaxonomy";

export default function DetailsFields() {
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const { data: categories = [] } = useCategories();
  const { data: types = [] } = useTitleTypes();
  const selected = watch("categoryIds") ?? [];
  const synopsis = watch("synopsis") ?? "";

  const toggleCategory = (id) =>
    setValue("categoryIds", selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id], { shouldDirty: true });

  return (
    <div className="flex flex-col gap-6">
      <Field label="Title" input={register("title")} error={errors.title?.message} placeholder="e.g. Kings & Queens" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field
          label="Type"
          options={[{ value: "", label: "Choose a type…" }, ...types.map((t) => ({ value: t.id, label: t.name }))]}
          input={register("type")}
          error={errors.type?.message}
        />
        <Field label="Release Year" type="number" inputMode="numeric" input={register("releaseYear")} error={errors.releaseYear?.message} />
      </div>

      <Field
        label="Synopsis"
        as="textarea"
        rows={2}
        input={register("synopsis")}
        error={errors.synopsis?.message}
        hint={`${synopsis.length}/200 · Shown on cards and in search.`}
      />
      <Field
        label="Full Description"
        as="textarea"
        rows={6}
        input={register("description")}
        error={errors.description?.message}
        hint="Shown on the title page. Plain text; line breaks are kept."
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <SelectField label="Language" name="language" options={LANGUAGES.map((l) => ({ value: l, label: l }))} />
        <SelectField label="Age Rating" name="ageRating" options={AGE_RATINGS.map((r) => ({ value: r, label: r }))} />
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-text-secondary">Categories</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = selected.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleCategory(c.id)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors",
                  on ? "border-brand bg-brand/15 text-brand" : "border-white/10 text-text-muted hover:border-white/30 hover:text-text-primary",
                )}
              >
                {c.name}
              </button>
            );
          })}
          {!categories.length && <p className="text-xs text-text-muted">No categories yet. Add them in the Types &amp; Categories tab.</p>}
        </div>
      </fieldset>
    </div>
  );
}

/** A select registered straight to the form. */
export function SelectField({ label, name, options, ...rest }) {
  const { register } = useFormContext();
  return (
    <Field label={label} options={options} input={register(name)} {...rest} />
  );
}
