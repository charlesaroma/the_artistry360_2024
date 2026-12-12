/* Image Drop */
import { useId, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";

import { HEIC_UNSUPPORTED, IMAGE_ACCEPT, imageToDataUrl, isAcceptedImage } from "@/utils/image";
import { cn } from "@/utils/cn";

const MAX_IMAGE_BYTES = 10 * 1024 ** 2;

/**
 * Drop or pick an image; it is downscaled in the browser before it is kept,
 * so a 12 MB phone photo never goes anywhere near storage.
 */
export default function ImageDrop({ label, hint, value, onChange, aspect = "aspect-[2/3]", maxWidth = 480 }) {
  const id = useId();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  const take = async (file) => {
    setError("");
    if (!file) return;
    if (!isAcceptedImage(file)) return setError("Use a JPG, PNG, WebP or iPhone (HEIC) photo.");
    if (file.size > MAX_IMAGE_BYTES) return setError("Images must be under 10 MB.");
    setBusy(true);
    try {
      onChange(await imageToDataUrl(file, maxWidth));
    } catch (err) {
      setError(err?.message === HEIC_UNSUPPORTED ? HEIC_UNSUPPORTED : "That image could not be read.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-label`} className="text-xs font-bold uppercase tracking-widest text-text-secondary">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }}
        className={cn(
          "group relative w-full overflow-hidden rounded-2xl border-2 border-dashed bg-surface-primary transition-colors",
          aspect,
          over ? "border-brand bg-brand/5" : "border-white/10",
        )}
      >
        {/* Filled: the image, with Replace and Remove on hover or keyboard focus. Empty: one big pick button. */}
        {value ? (
          <>
            <img src={value} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-end justify-center gap-2 bg-linear-to-t from-black/80 to-transparent p-3 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
              <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost min-h-9 px-3 py-1.5 text-xs">Replace</button>
              <button type="button" onClick={() => onChange("")} aria-label={`Remove ${label}`} className="btn btn-danger min-h-9 px-3 py-1.5 text-xs">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-labelledby={`${id}-label`}
            className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center text-text-muted hover:text-text-primary"
          >
            {busy ? <LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-7 w-7" aria-hidden="true" />}
            <span className="text-xs font-bold">Drop an image or click to choose</span>
            {hint && <span className="text-xs">{hint}</span>}
          </button>
        )}
      </div>
      {/* The real file input, hidden; clearing its value lets the same file be picked twice. */}
      <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} />
      {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}
