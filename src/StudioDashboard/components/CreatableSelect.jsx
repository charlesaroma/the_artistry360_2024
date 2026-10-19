/* Creatable Select */
// A dropdown whose last choice is "+ Add a new …": pick it and the dropdown
// becomes a name box; the new value is saved to its list (`onCreate`) and
// selected, so nobody leaves the form to add a missing option.
import { useState } from "react";
import { Check, X } from "lucide-react";

import Field from "@/components/ui/Field";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";

// A sentinel option value no real item can have.
const NEW = "__new__";

/**
 * `options` [{ value, label }] or `groups` [{ label, options }];
 * `onCreate(name)` resolves to the value to select; `noun` names one item
 * ("language") for the prompts.
 */
export default function CreatableSelect({ label, value, onChange, options, groups, onCreate, noun, placeholder, hint, error, id: givenId }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const cancel = () => {
    setAdding(false);
    setName("");
    setProblem("");
  };
  const save = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    setProblem("");
    try {
      onChange(await onCreate(name));
      cancel();
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} hint={adding ? `Saved to the ${noun} list for everyone.` : hint} error={problem || error}>
      {(id) =>
        adding ? (
          <div className="flex gap-2">
            <input
              id={givenId ?? id}
              autoFocus
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              // Enter saves this name, not the whole form; Escape goes back to the list.
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  save();
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  cancel();
                }
              }}
              placeholder={`New ${noun}`}
              className="input flex-1 rounded-xl"
            />
            <button type="button" onClick={save} disabled={!name.trim() || busy} aria-label={`Add ${noun}`} className="grid min-h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-brand text-surface-primary hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50">
              <Check className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={cancel} aria-label="Cancel" className="grid min-h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl border border-border-subtle text-text-muted hover:text-text-primary">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          // Picking the sentinel switches to the name box instead of changing the value.
          <StudioSelect id={givenId ?? id} value={value ?? ""} onChange={(e) => (e.target.value === NEW ? setAdding(true) : onChange(e.target.value))} aria-invalid={Boolean(error) || undefined}>
            {placeholder && <option value="">{placeholder}</option>}
            {groups
              ? groups.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </optgroup>
                ))
              : options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            {/* Always last, after every real option. */}
            <option value={NEW}>+ Add a new {noun}…</option>
          </StudioSelect>
        )
      }
    </Field>
  );
}
