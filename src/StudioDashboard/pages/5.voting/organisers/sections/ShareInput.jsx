/* Share Input */
import { useState } from "react";

/** An organiser's revenue share, saved when it changes and the field is left. */
export default function ShareInput({ value, label, onSave }) {
  const [draft, setDraft] = useState(String(value));
  const [last, setLast] = useState(value);
  // A saved change elsewhere (or a refresh) resets the box.
  if (value !== last) {
    setLast(value);
    setDraft(String(value));
  }
  const commit = () => {
    if (Number(draft) !== value) onSave(Number(draft));
  };
  return (
    <label className="flex items-center gap-1">
      <span className="sr-only">{label}</span>
      <input type="number" min="0" max="100" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} className="input w-20 rounded-lg px-2 py-1.5 text-sm tabular-nums" />
      <span className="text-sm text-text-muted">%</span>
    </label>
  );
}
