/* Add Chip */
// The last chip in a chip list: "+ New" opens a small name box; the new item
// is saved to its list (`onCreate`) and, by the caller, switched on.
import { useState } from "react";
import { Check, Plus, X } from "lucide-react";

export default function AddChip({ noun, onCreate }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => {
    setOpen(false);
    setName("");
    setProblem("");
  };
  const save = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    setProblem("");
    try {
      await onCreate(name.trim());
      close();
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Closed: just the dashed "+ New" chip.
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-white/20 px-4 text-xs font-bold text-text-muted transition-colors hover:border-brand hover:text-brand">
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New {noun}
      </button>
    );
  }
  return (
    <span className="flex flex-col gap-1">
      <span className="flex items-center gap-1 rounded-full border border-brand/40 bg-surface-primary py-0.5 pl-3 pr-1">
        <input
          autoFocus
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          // Enter saves this item, not the whole form; Escape closes the box.
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              save();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
          placeholder={`New ${noun}`}
          aria-label={`New ${noun}`}
          className="w-36 bg-transparent text-xs font-bold text-text-primary outline-none placeholder:text-text-muted"
        />
        <button type="button" onClick={save} disabled={!name.trim() || busy} aria-label={`Add ${noun}`} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-brand text-surface-primary disabled:cursor-not-allowed disabled:opacity-50">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button type="button" onClick={close} aria-label="Cancel" className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-text-muted hover:text-text-primary">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </span>
      {/* A duplicate or failed save shows under the box, which stays open to fix it. */}
      {problem && <span role="alert" className="pl-3 text-xs text-danger">{problem}</span>}
    </span>
  );
}
