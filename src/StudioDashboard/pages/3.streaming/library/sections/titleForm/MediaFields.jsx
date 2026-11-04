/* Title Media Fields */
import { useFormContext } from "react-hook-form";

import { cn } from "@/utils/cn";
import CaptionsField from "./CaptionsField";
import ImageDrop from "./ImageDrop";
import VideoField from "./VideoField";

/**
 * The title's video (a series: per episode, in Episodes), its trailer (what
 * the stream site's home hero plays), poster (2:3, cards) and backdrop (16:9,
 * the title page hero). `frames` are stills taken from the uploaded video, offered as
 * one-click posters.
 *
 * The rule: a poster is a frame from the film, not a portrait. Headshots
 * belong on talent profiles; on the stream site a wall of faces reads like a
 * talent directory, and nobody can tell what the film is.
 */
export default function MediaFields({ titleId, frames = [] }) {
  const { watch, setValue } = useFormContext();
  const poster = watch("poster");
  const backdrop = watch("backdrop");
  const set = (name) => (v) => setValue(name, v, { shouldDirty: true });

  return (
    <div className="flex flex-col gap-6">
      {titleId && (
        <>
          <VideoField titleId={titleId} kind="video" />
          <VideoField titleId={titleId} kind="trailer" />
          <CaptionsField titleId={titleId} />
        </>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <ImageDrop label="Poster" hint="2:3, at least 600 × 900. A frame from the film, not a portrait." value={poster} onChange={set("poster")} />
        <ImageDrop label="Backdrop" hint="16:9, at least 1920 × 1080. A wide still from this title: it shows in hover previews, the hero and banners, so pick a frame that matches the poster." value={backdrop} onChange={set("backdrop")} aspect="aspect-video" maxWidth={1280} />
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


    </div>
  );
}
