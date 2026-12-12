/* Title Credits Fields */
import { useMemo, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { BookmarkPlus, Copy, Plus, Trash2 } from "lucide-react";

import Select from "@/components/dashboard/Select";
import { peopleResource, streamingPeople, titlesResource, useCollection } from "@/store/tanstackStore/queries/admin";
import { CREW_ROLES } from "@/utils/streaming";

const key = (name) => name?.trim().toLowerCase() ?? "";

/**
 * The names to offer in one list (cast or crew), each with the role to fill in: the saved cast & crew list
 * (Streaming › Cast & Crew) first, then anyone already credited on another title, so the picker helps even
 * before the API has the saved list.
 */
function useSuggestions(side, people, titles) {
  return useMemo(() => {
    const out = new Map();
    for (const p of people) {
      if (p.kind === side || p.kind === "both") out.set(key(p.name), { name: p.name, role: p.roles[0] ?? "", saved: true });
    }
    for (const t of titles) {
      for (const c of t[side] ?? []) {
        if (c.name?.trim() && !out.has(key(c.name))) out.set(key(c.name), { name: c.name.trim(), role: side === "crew" ? c.role ?? "" : "", saved: false });
      }
    }
    return out;
  }, [side, people, titles]);
}

// One credit list (cast or crew): pick people (or type a new name), set the role, remove, or copy another title's.
function PeopleList({ name, legend, rolePlaceholder, roleOptions, titleId, people, titles, savedNames, onSave }) {
  const { register, setValue, getValues, formState: { errors } } = useFormContext();
  const { fields, append, remove } = useFieldArray({ name });
  const rows = useWatch({ name }) ?? [];
  const suggestions = useSuggestions(name, people, titles);
  const [saving, setSaving] = useState(null);
  const [copyFrom, setCopyFrom] = useState("");
  const roleListId = `${name}-roles`;
  const nameListId = `${name}-people`;
  const noun = name === "cast" ? "cast member" : "crew member";

  // Other titles with credits on this side, to copy from.
  const sources = titles.filter((t) => t.id !== titleId && (t[name] ?? []).some((c) => c.name?.trim()));

  // Picking a known name fills in their usual role, if the role is still empty.
  const nameField = (i) => {
    const field = register(`${name}.${i}.name`);
    return {
      ...field,
      onChange: (e) => {
        field.onChange(e);
        const known = suggestions.get(key(e.target.value));
        if (known?.role && !getValues(`${name}.${i}.role`)) setValue(`${name}.${i}.role`, known.role, { shouldDirty: true });
      },
    };
  };

  // Adds everyone from another title who isn't on this list yet.
  const copy = (id) => {
    setCopyFrom("");
    const source = titles.find((t) => t.id === id);
    if (!source) return;
    const have = new Set(rows.map((r) => key(r.name)));
    const fresh = (source[name] ?? []).filter((c) => c.name?.trim() && !have.has(key(c.name))).map((c) => ({ name: c.name.trim(), role: c.role ?? "" }));
    // An empty first row (added and never filled) is replaced, not kept above the copy.
    if (rows.length === 1 && !rows[0]?.name?.trim() && !rows[0]?.role?.trim()) remove(0);
    if (fresh.length) append(fresh);
  };

  const save = async (i) => {
    const row = rows[i];
    setSaving(i);
    try {
      await onSave({ name: row.name.trim(), kind: name, roles: name === "crew" && row.role?.trim() ? [row.role.trim()] : [] });
    } catch {
      // The app-wide notice says why (e.g. already on the list).
    } finally {
      setSaving(null);
    }
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-widest text-text-secondary">{legend}</legend>
      {/* Suggestions for the browser's autocomplete; any name or role can still be typed. */}
      <datalist id={nameListId}>
        {[...suggestions.values()].map((s) => <option key={key(s.name)} value={s.name}>{s.role || undefined}</option>)}
      </datalist>
      {roleOptions && (
        <datalist id={roleListId}>
          {roleOptions.map((r) => <option key={r} value={r} />)}
        </datalist>
      )}
      {fields.map((f, i) => {
        const typed = rows[i]?.name?.trim();
        const unsaved = streamingPeople && typed && !savedNames.has(key(typed));
        return (
          <div key={f.id} className="flex flex-col gap-1">
            <div className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
              <div>
                <input className="input" placeholder="Name: start typing to pick" list={nameListId} autoComplete="off" aria-label={`${legend} ${i + 1} name`} {...nameField(i)} />
                {errors[name]?.[i]?.name && <p role="alert" className="mt-1 text-xs text-danger">{errors[name][i].name.message}</p>}
              </div>
              <input className="input" placeholder={rolePlaceholder} list={roleOptions ? roleListId : undefined} aria-label={`${legend} ${i + 1} role`} {...register(`${name}.${i}.role`)} />
              <button type="button" onClick={() => remove(i)} aria-label={`Remove ${legend.toLowerCase()} ${i + 1}`} className="grid h-12 w-11 cursor-pointer place-items-center rounded-xl text-text-muted hover:bg-danger-muted hover:text-danger">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {/* A name that isn't on the saved list yet: one tap saves it for next time. */}
            {unsaved && (
              <button type="button" onClick={() => save(i)} disabled={saving === i} className="inline-flex w-fit cursor-pointer items-center gap-1.5 px-1 text-xs font-semibold text-brand hover:underline disabled:opacity-60">
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" /> {saving === i ? "Saving…" : `Save ${typed} to Cast & Crew`}
              </button>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => append({ name: "", role: "" })} className="btn btn-ghost">
          <Plus className="h-4 w-4" aria-hidden="true" /> Add {noun}
        </button>
        {sources.length > 0 && (
          <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Copy the {legend.toLowerCase()} of another title</span>
            <Select value={copyFrom} onChange={(e) => copy(e.target.value)} wrapperClassName="min-w-56" className="min-h-11 py-2 text-sm">
              <option value="">Copy {legend.toLowerCase()} from…</option>
              {sources.map((t) => <option key={t.id} value={t.id}>{t.title} ({(t[name] ?? []).length})</option>)}
            </Select>
          </label>
        )}
      </div>
    </fieldset>
  );
}

/** `titleId`: the title being edited, left out of "Copy from…". */
export default function CreditsFields({ titleId }) {
  const titles = useCollection(titlesResource).items;
  const list = useCollection(peopleResource);
  // Before the API has the saved list, suggestions come from other titles only.
  const people = useMemo(() => (streamingPeople ? list.items : []), [list.items]);
  const savedNames = useMemo(() => new Set(people.map((p) => key(p.name))), [people]);
  const shared = { titleId, people, titles, savedNames, onSave: list.create };

  return (
    <div className="flex flex-col gap-8">
      <PeopleList name="cast" legend="Cast" rolePlaceholder="Character" {...shared} />
      <PeopleList name="crew" legend="Crew" rolePlaceholder="Role, e.g. Director" roleOptions={CREW_ROLES} {...shared} />
      <p className="text-xs text-text-muted">
        Credits appear on the title page. Only add people who have agreed to be credited (MOU 8.6).
        {streamingPeople && " Names come from Streaming › Cast & Crew; manage the list there."}
      </p>
    </div>
  );
}
