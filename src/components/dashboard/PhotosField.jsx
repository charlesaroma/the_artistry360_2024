/* Photos Field */
import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageUp, X } from "lucide-react";

import Field from "@/components/ui/Field";
import { HEIC_UNSUPPORTED, IMAGE_ACCEPT, imageToDataUrl, isAcceptedImage } from "@/utils/image";
import { cn } from "@/utils/cn";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * A short ordered list of photos: choose several at once (each downscaled in the browser, like PhotoField),
 * move one earlier or later, or remove it. The order here is the order the site shows them in.
 */
export default function PhotosField({ label, value = [], onChange, max = 8, maxWidth = 1000, aspect = "aspect-[4/5]", hint, error }) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const room = max - value.length;

  const pick = async (e) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    setProblem("");
    if (!files.length) return;
    const bad = files.filter((f) => !isAcceptedImage(f) || f.size > MAX_BYTES);
    const good = files.filter((f) => !bad.includes(f)).slice(0, room);
    const notes = [];
    if (bad.length) notes.push(`${bad.length} skipped (JPG, PNG, WebP or HEIC under 10 MB only)`);
    if (files.length - bad.length > room) notes.push(`only ${max} photos in all`);
    setBusy(true);
    try {
      const added = [];
      for (const f of good) {
        try {
          added.push(await imageToDataUrl(f, maxWidth));
        } catch (err) {
          notes.push(err?.message === HEIC_UNSUPPORTED ? `${f.name}: ${HEIC_UNSUPPORTED}` : `${f.name} couldn't be read`);
        }
      }
      if (added.length) onChange([...value, ...added]);
    } finally {
      setBusy(false);
      if (notes.length) setProblem(`${notes.join("; ")}.`);
    }
  };

  const move = (i, step) => {
    const next = [...value];
    [next[i], next[i + step]] = [next[i + step], next[i]];
    onChange(next);
  };

  return (
    <Field label={label} hint={hint} error={problem || error}>
      {(id) => (
        <div className="flex flex-wrap gap-3">
          {value.map((src, i) => (
            <div key={`${i}-${src.slice(-24)}`} className={cn("relative w-28 shrink-0 overflow-hidden rounded-xl border border-border-default bg-surface-primary", aspect)}>
              <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
              <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-bold text-white">{i + 1}</span>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove photo ${i + 1}`} className="absolute right-1.5 top-1.5 grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/70 text-white hover:bg-danger">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/70 text-white hover:bg-brand hover:text-black disabled:invisible">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Move photo ${i + 1} later`} className="grid h-7 w-7 cursor-pointer place-items-center rounded-full bg-black/70 text-white hover:bg-brand hover:text-black disabled:invisible">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
          {room > 0 && (
            // The tile is the button; the real file input inside it is visually hidden.
            <label className={cn("flex w-28 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-white/15 p-2 text-center text-xs font-semibold text-text-secondary transition-colors hover:border-brand/50", aspect, busy && "pointer-events-none opacity-60")}>
              <ImageUp className="h-5 w-5" aria-hidden="true" />
              {busy ? "Preparing…" : value.length ? "Add more" : "Add photos"}
              <span className="font-normal text-text-muted">{room} left</span>
              <input id={id} type="file" multiple accept={IMAGE_ACCEPT} onChange={pick} disabled={busy} className="sr-only" />
            </label>
          )}
        </div>
      )}
    </Field>
  );
}
