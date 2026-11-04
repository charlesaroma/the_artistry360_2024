/* Class Player */
import { useEffect, useRef, useState } from "react";

import Modal from "@/components/ui/Modal";
import { useClassPlayback } from "@/store/tanstackStore/queries/site";

/**
 * Watch a class live, or its recording, in a dialog. The link (HLS) is
 * fetched when the dialog opens and never kept, since a signed one expires.
 * hls.js plays it wherever the browser has Media Source Extensions (loaded
 * only then); the browser's own HLS only where it hasn't (iPhone). Recent
 * Chrome claims HLS itself but stalls on signed streams, so it isn't asked first.
 */
export default function ClassPlayer({ liveClass, onClose }) {
  const { data: playback, error, refetch, isFetching } = useClassPlayback(liveClass.id);
  const videoRef = useRef(null);
  // A live stream can take a few seconds to reach viewers after OBS starts.
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const url = playback?.url;
    if (!video || !url) return;
    let hls = null;
    let stopped = false;
    import("hls.js").then(({ default: Hls }) => {
      if (stopped) return;
      if (Hls.isSupported()) {
        hls = new Hls({ lowLatencyMode: playback.kind === "live" });
        hls.on(Hls.Events.ERROR, (_, data) => data.fatal && setFailed(true));
        hls.loadSource(url);
        hls.attachMedia(video);
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
      } else {
        setFailed(true);
      }
    });
    return () => {
      stopped = true;
      hls?.destroy();
    };
  }, [playback]);

  const retry = () => {
    setFailed(false);
    refetch();
  };

  return (
    <Modal isOpen onClose={onClose} title={liveClass.title} size="lg">
      {error ? (
        <p className="rounded-xl border border-border-subtle bg-surface-card p-6 text-sm text-text-secondary">{error.message}</p>
      ) : (
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
          <video ref={videoRef} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-contain">
            <track kind="captions" />
          </video>
          {failed && (
            <div className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center">
              <div>
                <p className="mb-4 text-sm text-white">
                  {playback?.kind === "live" ? "The stream is starting. Give it a moment and try again." : "This video couldn't play. Try again in a moment."}
                </p>
                <button type="button" onClick={retry} disabled={isFetching} className="btn btn-primary">Try again</button>
              </div>
            </div>
          )}
        </div>
      )}
      <p className="mt-4 text-sm text-text-secondary">
        {liveClass.instructor}
        {playback?.kind === "live" && <span className="ml-3 font-semibold text-danger">● Live</span>}
        {playback?.kind === "replay" && <span className="ml-3 text-text-muted">Recording</span>}
      </p>
    </Modal>
  );
}
