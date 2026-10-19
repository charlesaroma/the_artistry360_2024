/* Monologue Card */
import { useState } from "react";
import { Play } from "lucide-react";

import { isPlayableUpload, youtubeEmbed, youtubeId, youtubeThumb } from "@/utils/video";

// Seconds as m:ss, or nothing when the length is unknown.
const formatLength = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : null);

/**
 * One clip. A YouTube clip shows its thumbnail until pressed; only then does
 * the (no-cookie) player load, so the page stays fast and nothing tracks a
 * visitor who never plays it. An upload plays in a native player.
 */
export default function MonologueCard({ monologue }) {
  const [playing, setPlaying] = useState(false);
  const ytId = monologue.source === "youtube" ? youtubeId(monologue.url) : null;
  const length = formatLength(monologue.duration);
  const playable = ytId || (monologue.source === "upload" && isPlayableUpload(monologue.url));
  // A broken or unsupported link shows nothing rather than a dead player.
  if (!playable) return null;

  return (
    <figure className="flex flex-col gap-3">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-border-default bg-black shadow-xl">
        {/* YouTube: thumbnail until pressed, then the sandboxed embed. Upload: the native player. */}
        {ytId ? (
          playing ? (
            <iframe
              src={youtubeEmbed(ytId)}
              title={monologue.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${monologue.title}`} className="group absolute inset-0 cursor-pointer">
              <img src={youtubeThumb(ytId)} alt="" loading="lazy" className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-black shadow-[0_8px_30px_rgb(0_0_0/0.5)] transition-transform group-hover:scale-110">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
              </span>
            </button>
          )
        ) : (
          <video src={monologue.url} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full object-contain">
            <track kind="captions" />
          </video>
        )}
      </div>
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-text-primary">{monologue.title}</span>
        {length && <span className="shrink-0 font-mono text-xs text-text-muted">{length}</span>}
      </figcaption>
    </figure>
  );
}
