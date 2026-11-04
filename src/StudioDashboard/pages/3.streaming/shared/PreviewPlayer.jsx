/* Preview Player */
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import Modal from "@/components/ui/Modal";
import { previewPlayback } from "@/store/tanstackStore/queries/admin";

/**
 * Watch what was uploaded, from the Studio: a film's video, an episode's, or
 * a trailer, exactly as viewers will get it (every size, locked), drafts too.
 * A trailer plays from its public link; anything else asks the API for a
 * fresh link when the dialog opens, never kept, since it expires.
 * hls.js plays it wherever the browser has Media Source Extensions (loaded
 * only then); the browser's own HLS only where it hasn't (iPhone). Recent
 * Chrome claims HLS itself, but its own player stalls on a locked stream
 * whose key and pieces come from two places, so it's never asked first.
 *
 * Under the picture: the size playing now, and a menu to hold one size, to
 * check each version the encoder made. Auto is what viewers get.
 *
 * `target`: { titleId, episodeId? } or { url } for a trailer.
 */
export default function PreviewPlayer({ target, label, onClose }) {
  const { titleId, episodeId = null } = target;
  const { data, error } = useQuery({
    queryKey: ["admin", "preview", titleId, episodeId],
    queryFn: ({ signal }) => previewPlayback({ titleId, episodeId }, { signal }),
    enabled: !target.url,
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
  const url = target.url ?? data?.url;
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [failed, setFailed] = useState(false);
  // Sizes in the stream, tallest first, with each one's index in hls.js's list.
  const [levels, setLevels] = useState([]);
  // -1 is Auto.
  const [chosen, setChosen] = useState(-1);
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;
    let hls = null;
    let stopped = false;
    const onError = () => setFailed(true);
    import("hls.js").then(({ default: Hls }) => {
      if (stopped) return;
      if (Hls.isSupported()) {
        hls = new Hls();
        hlsRef.current = hls;
        hls.on(Hls.Events.ERROR, (_, d) => d.fatal && setFailed(true));
        hls.on(Hls.Events.MANIFEST_PARSED, (_, d) =>
          setLevels(d.levels.map((l, index) => ({ index, height: l.height, width: l.width, bitrate: l.bitrate })).sort((a, b) => b.height - a.height)),
        );
        hls.on(Hls.Events.LEVEL_SWITCHED, (_, d) => {
          const l = hls.levels[d.level];
          setPlaying(l ? { height: l.height, width: l.width, bitrate: l.bitrate } : null);
        });
        hls.loadSource(url);
        hls.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.addEventListener("error", onError);
        video.src = url;
      } else {
        setFailed(true);
      }
    });
    return () => {
      stopped = true;
      hls?.destroy();
      hlsRef.current = null;
      video.removeEventListener("error", onError);
      setLevels([]);
      setChosen(-1);
      setPlaying(null);
    };
  }, [url]);

  // A fixed size switches at once (the buffer is dropped); Auto hands it back to the player.
  const choose = (index) => {
    setChosen(index);
    if (hlsRef.current) hlsRef.current.currentLevel = index;
  };

  return (
    <Modal isOpen onClose={onClose} title={label} size="lg">
      {error ? (
        <p className="rounded-xl border border-border-subtle bg-surface-card p-6 text-sm text-text-secondary">{error.message}</p>
      ) : (
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
          <video ref={videoRef} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-contain">
            <track kind="captions" />
          </video>
          {failed && (
            <div className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center">
              <p className="text-sm text-white">This video couldn't play. Close this and try again in a moment.</p>
            </div>
          )}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-muted">
          {playing ? (
            <>
              Playing <span className="font-bold text-text-primary">{playing.height}p</span>
              {` (${playing.width}×${playing.height}, ${(playing.bitrate / 1e6).toFixed(1)} Mbps)`}
              {chosen === -1 ? " · Auto picks the size as it measures your connection, as viewers get it." : " · held at this size."}
            </>
          ) : (
            "Auto picks the size as it measures your connection, the same as on the stream site."
          )}
        </p>
        {levels.length > 1 && (
          <label className="flex items-center gap-2 text-xs text-text-secondary">
            Quality
            <select
              value={chosen}
              onChange={(e) => choose(Number(e.target.value))}
              className="min-h-9 cursor-pointer rounded-lg border border-border-subtle bg-surface-card px-2 text-xs text-text-primary"
            >
              <option value={-1}>Auto{chosen === -1 && playing ? ` (${playing.height}p)` : ""}</option>
              {levels.map((l) => (
                <option key={l.index} value={l.index}>{l.height}p</option>
              ))}
            </select>
          </label>
        )}
      </div>
    </Modal>
  );
}
