/* Multi Select */
import { useState } from "react";
import { Plus, X } from "lucide-react";

import Field from "@/components/ui/Field";
import StudioSelect from "@/StudioDashboard/components/StudioSelect";

/**
 * Many values from a dropdown: pick one and it becomes a removable chip; the
 * dropdown then lists only what's left. `groups` gives the list headed
 * sections. `allowCustom` adds a box for values not on the list; with
 * `onCreate` that box also saves the value to the list for everyone.
 */
export default function MultiSelect({ label, value = [], onChange, options = [], groups, max = 10, allowCustom = false, onCreate, noun = "option", placeholder = "Add…", hint, error }) {
  const [custom, setCustom] = useState("");
  const [problem, setProblem] = useState("");
  // Show the typing box for free values, or for saving new ones to the list.
  const typed = allowCustom || Boolean(onCreate);
  const full = value.length >= max;
  // Hide what is already chosen from the dropdown.
  const left = (list) => list.filter((o) => !value.includes(o));

  const add = (item) => {
    const v = item.trim();
    // Ignore blanks, anything past the limit, and case-insensitive repeats.
    if (!v || full || value.some((x) => x.toLowerCase() === v.toLowerCase())) return;
    onChange([...value, v]);
  };
  const addCustom = async () => {
    const name = custom.slice(0, 40);
    setProblem("");
    try {
      add(onCreate ? await onCreate(name) : name);
      setCustom("");
    } catch (err) {
      setProblem(err.message);
    }
  };

  return (
    <Field label={label} hint={full ? `Up to ${max}. Remove one to add another.` : hint} error={problem || error}>
      {(id) => (
        <div className="flex flex-col gap-2">
          {/* Chosen Chips */}
          {value.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {value.map((v) => (
                <li key={v} className="flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 py-1 pl-3 pr-1 text-xs font-semibold text-brand">
                  {v}
                  <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="grid h-6 w-6 place-items-center rounded-full hover:bg-brand/20">
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            {/* Value stays empty: the select is a picker, not a holder, so it resets after each choice. */}
            <StudioSelect id={id} value="" disabled={full} onChange={(e) => add(e.target.value)} wrapperClassName="flex-1">
              <option value="">{placeholder}</option>
              {groups
                // Drop a group heading once all of its options are chosen.
                ? groups.map((g) => left(g.options).length > 0 && (
                    <optgroup key={g.label} label={g.label}>
                      {left(g.options).map((o) => <option key={o} value={o}>{o}</option>)}
                    </optgroup>
                  ))
                : left(options).map((o) => <option key={o} value={o}>{o}</option>)}
            </StudioSelect>
            {typed && (
              <div className="flex flex-1 gap-2">
                <input
                  value={custom}
                  disabled={full}
                  maxLength={onCreate ? 40 : 30}
                  onChange={(e) => setCustom(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    addCustom();
                  }}
                  placeholder={onCreate ? `Not listed? New ${noun}` : "Or type your own"}
                  aria-label={onCreate ? `Add a new ${noun} to the list` : `Add your own ${label.toLowerCase()}`}
                  className="input flex-1"
                />
                <button type="button" onClick={addCustom} disabled={full || !custom.trim()} aria-label="Add" className="btn btn-ghost min-h-11 px-3">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </Field>
  );
}
