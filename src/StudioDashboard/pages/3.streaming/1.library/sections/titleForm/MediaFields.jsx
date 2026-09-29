/* Title Media Fields */
import { useFormContext } from "react-hook-form";

import Field from "@/components/ui/Field";
import { cn } from "@/utils/cn";
import ImageDrop from "./ImageDrop";

/**
 * Poster (2:3, cards), backdrop (16:9, the title page hero) and an optional
 * trailer link. `frames` are stills taken from the uploaded video, offered as
 * one-click posters.
 *
 * The rule: a poster is a frame from the film, not a portrait. Headshots
 * belong on talent profiles; on the stream site a wall of faces reads like a
 * talent directory, and nobody can tell what the film is.
 */
export default function MediaFields({ frames = [] }) {
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const poster = watch("poster");
  const backdrop = watch("backdrop");
  const set = (name) => (v) => setValue(name, v, { shouldDirty: true });

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ImageDrop label="Poster" hint="2:3, at least 600 × 900. A frame from the film, not a portrait." value={poster} onChange={set("poster")} />
        <ImageDrop label="Backdrop" hint="16:9, at least 1920 × 1080" value={backdrop} onChange={set("backdrop")} aspect="aspect-video" maxWidth={1280} />
      </div>

      {frames.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-text-secondary">
            Stills from your video
          </legend>
          <div className="grid grid-cols-3 gap-3">
            {frames.map((src, i) => (
              <button
                key={src.slice(-24)}
                type="button"
                onClick={() => { set("backdrop")(src); if (!poster) set("poster")(src); }}
                aria-label={`Use still ${i + 1} as the backdrop`}
                className={cn(
                  "aspect-video cursor-pointer overflow-hidden rounded-xl border-2 transition-colors",
                  backdrop === src ? "border-brand" : "border-transparent hover:border-white/30",
                )}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-text-muted">Click a still to use it as the backdrop (and the poster, if none is set). Stills make better posters than headshots: headshots belong on talent profiles.</p>
        </fieldset>
      )}

      <Field
        label="Trailer Link (optional)"
        type="url"
        placeholder="https://www.youtube.com/watch?v=…"
        input={register("trailerUrl")}
        error={errors.trailerUrl?.message}
        hint="A YouTube or Vimeo link. Uploaded trailers arrive with the provider integration."
      />
    </div>
  );
}
