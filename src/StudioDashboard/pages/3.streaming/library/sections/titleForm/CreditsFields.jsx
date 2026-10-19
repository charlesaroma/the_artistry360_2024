/* Title Credits Fields */
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";

import { CREW_ROLES } from "@/utils/streaming";

// One credit list (cast or crew): add, edit and remove rows.
function PeopleList({ name, legend, rolePlaceholder, roleOptions }) {
  const { register, formState: { errors } } = useFormContext();
  const { fields, append, remove } = useFieldArray({ name });
  const listId = `${name}-roles`;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">{legend}</legend>
      {/* Suggested roles for the browser's autocomplete; any role can still be typed. */}
      {roleOptions && (
        <datalist id={listId}>
          {roleOptions.map((r) => <option key={r} value={r} />)}
        </datalist>
      )}
      {fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
          <div>
            <input className="input" placeholder="Name" aria-label={`${legend} ${i + 1} name`} {...register(`${name}.${i}.name`)} />
            {errors[name]?.[i]?.name && <p role="alert" className="mt-1 text-xs text-danger">{errors[name][i].name.message}</p>}
          </div>
          <input className="input" placeholder={rolePlaceholder} list={roleOptions ? listId : undefined} aria-label={`${legend} ${i + 1} role`} {...register(`${name}.${i}.role`)} />
          <button type="button" onClick={() => remove(i)} aria-label={`Remove ${legend.toLowerCase()} ${i + 1}`} className="grid h-12 w-11 cursor-pointer place-items-center rounded-lg text-text-muted hover:bg-danger-muted hover:text-danger">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => append({ name: "", role: "" })} className="btn btn-ghost self-start">
        <Plus className="h-4 w-4" aria-hidden="true" /> Add {legend === "Cast" ? "cast member" : "crew member"}
      </button>
    </fieldset>
  );
}

export default function CreditsFields() {
  return (
    <div className="flex flex-col gap-8">
      <PeopleList name="cast" legend="Cast" rolePlaceholder="Character" />
      <PeopleList name="crew" legend="Crew" rolePlaceholder="Role, e.g. Director" roleOptions={CREW_ROLES} />
      <p className="text-xs text-text-muted">
        Credits appear on the title page. Only add people who have agreed to be credited (MOU 8.6).
      </p>
    </div>
  );
}
