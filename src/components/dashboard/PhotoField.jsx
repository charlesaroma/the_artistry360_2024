/* Photo Field */
import { useState } from "react";
import { ImageUp, Trash2 } from "lucide-react";

import Field from "@/components/ui/Field";
import PosterImage from "@/components/ui/PosterImage";
import { HEIC_UNSUPPORTED, IMAGE_ACCEPT, imageToDataUrl, isAcceptedImage } from "@/utils/image";
import { cn } from "@/utils/cn";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * A photo: upload one (downscaled in the browser before it is kept) or paste
 * an https link. iPhone HEIC photos become JPEGs where the browser can read them. Shows a preview at the shape it will be shown in. With
 * `fit="contain"` (posters) the preview shows the whole picture instead of
 * cropping it to the tile.
 */
export default function PhotoField({ label, value, onChange, aspect = "aspect-square", fit = "cover", maxWidth = 960, hint, error }) {
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    // Clear the input so picking the same file again still fires onChange.
    e.target.value = "";
    setProblem("");
    if (!file) return;
    if (!isAcceptedImage(file)) return setProblem("Use a JPG, PNG, WebP or iPhone (HEIC) photo.");
    if (file.size > MAX_BYTES) return setProblem("Keep photos under 10 MB.");
    setBusy(true);
    try {
      onChange(await imageToDataUrl(file, maxWidth), file.name);
    } catch (err) {
      setProblem(err?.message === HEIC_UNSUPPORTED ? HEIC_UNSUPPORTED : "That image couldn't be read. Try another.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field label={label} hint={hint} error={problem || error}>
      {(id) => (
        <div className="flex gap-4">
          {/* Preview at the shape the photo will be shown in. */}
          <div className={cn("w-28 shrink-0 overflow-hidden rounded-xl border border-border-default bg-surface-primary", aspect)}>
            {value ? (fit === "contain" ? <PosterImage src={value} className="h-full w-full" /> : <img src={value} alt="" className="h-full w-full object-cover" />) : <span className="grid h-full place-items-center text-xs text-text-muted">No photo</span>}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {/* The label is the button; the real file input inside it is visually hidden. */}
            <label className={cn("btn btn-ghost min-h-11 w-fit px-4", busy && "opacity-60")}>
              <ImageUp className="h-4 w-4" aria-hidden="true" /> {busy ? "Preparing…" : value ? "Replace" : "Upload"}
              <input id={id} type="file" accept={IMAGE_ACCEPT} onChange={pick} disabled={busy} className="sr-only" />
            </label>
            <input
              type="url"
              // An uploaded photo is a data URL, too long to show, so the link box stays empty for it.
              value={value?.startsWith("data:") ? "" : value ?? ""}
              onChange={(e) => onChange(e.target.value.trim())}
              placeholder={value?.startsWith("data:") ? "Uploaded photo" : "or paste an https:// link"}
              aria-label={`${label} link`}
              className="input"
            />
            {value && (
              <button type="button" onClick={() => onChange("")} className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-danger">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
              </button>
            )}
          </div>
        </div>
      )}
    </Field>
  );
}
