/* Title Details Fields */
import { Controller, useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import AddChip from "@/StudioDashboard/components/AddChip";
import CreatableSelect from "@/StudioDashboard/components/CreatableSelect";
import { advisoriesResource, categoriesResource, typesResource, useAddOption, useCollection, useOptionLists } from "@/store/tanstackStore/queries/admin";
import { cn } from "@/utils/cn";
import { AGE_RATINGS, AGE_RATING_MEANING } from "@/utils/streaming";

// Types, categories and warnings are added here too, without leaving the
// form; they land in Types & Categories like any other.
export default function DetailsFields() {
  const { register, control, watch, setValue, formState: { errors } } = useFormContext();
  const categoriesList = useCollection(categoriesResource);
  const typesList = useCollection(typesResource);
  const advisoriesList = useCollection(advisoriesResource);
  const categories = categoriesList.items;
  const types = typesList.items;
  const advisoryList = advisoriesList.items;
  const { languages } = useOptionLists();
  const addLanguage = useAddOption("languages");
  const selected = watch("categoryIds") ?? [];
  const synopsis = watch("synopsis") ?? "";
  const rating = watch("ageRating");
  const advisories = watch("advisories") ?? [];
  // Chips toggle in and out of the form's lists; shouldDirty enables Save.
  const toggleAdvisory = (a) =>
    setValue("advisories", advisories.includes(a) ? advisories.filter((x) => x !== a) : [...advisories, a], { shouldDirty: true });

  const toggleCategory = (id) =>
    setValue("categoryIds", selected.includes(id) ? selected.filter((c) => c !== id) : [...selected, id], { shouldDirty: true });

  // A new one is switched on at once: that's why it was added.
  const newAdvisory = async (name) => {
    const created = await advisoriesList.create({ name });
    setValue("advisories", [...advisories, created.name], { shouldDirty: true });
  };
  const newCategory = async (name) => {
    const created = await categoriesList.create({ name });
    setValue("categoryIds", [...selected, created.id], { shouldDirty: true });
  };
  const newType = async (name) => (await typesList.create({ name })).id;

  return (
    <div className="flex flex-col gap-6">
      <Field label="Title" input={register("title")} error={errors.title?.message} placeholder="e.g. Kings & Queens" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <CreatableSelect label="Type" noun="type" value={field.value} onChange={field.onChange} placeholder="Choose a type…" options={types.map((t) => ({ value: t.id, label: t.name }))} onCreate={newType} error={errors.type?.message} />
          )}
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
        <Controller
          name="language"
          control={control}
          render={({ field }) => (
            // Keep the current value listed even if it was removed from the shared list.
            <CreatableSelect label="Language" noun="language" value={field.value} onChange={field.onChange} options={[...new Set([...languages, field.value].filter(Boolean))].map((l) => ({ value: l, label: l }))} onCreate={addLanguage} error={errors.language?.message} />
          )}
        />
        <div>
          <SelectField label="Age Rating" name="ageRating" options={AGE_RATINGS.map((r) => ({ value: r, label: r }))} />
          {/* What the chosen rating means, in words. */}
          <p className="mt-2 text-xs text-text-muted">{AGE_RATING_MEANING[rating]}</p>
        </div>
      </div>

      <fieldset>
        <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">Content warnings</legend>
        <p className="mb-3 text-xs text-text-muted">Shown with the rating on the title page and when the film starts, so parents can decide.</p>
        <div className="flex flex-wrap gap-2">
          {/* Warnings are stored on the title by name; the stream site shows them as written. */}
          {advisoryList.map((a) => {
            const on = advisories.includes(a.name);
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleAdvisory(a.name)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors",
                  on ? "border-warning bg-warning-muted text-warning" : "border-white/10 text-text-muted hover:border-white/30 hover:text-text-primary",
                )}
              >
                {a.name}
              </button>
            );
          })}
          <AddChip noun="warning" onCreate={newAdvisory} />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-text-secondary">Categories</legend>
        <div className="flex flex-wrap gap-2">
          {/* Categories are stored by id. */}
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
          <AddChip noun="category" onCreate={newCategory} />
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
