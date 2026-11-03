/* Uploads Provider */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { createUpload, requestDirectUpload, serverTracksUploads, setEpisodeVideo, setTitleTrailer, setTitleVideo, titleQueries, waitForProcessing } from "@/store/tanstackStore/queries/admin";
import { UploadsContext, trailerUploadId } from "./UploadsContext";

/**
 * Owns every video transfer in the Studio. It sits in the Studio shell, so an
 * upload outlives the modal that started it and the module you were on: close
 * the wizard, go edit a news post, and the dock keeps counting.
 *
 * Each upload moves: uploading <-> paused -> processing -> ready, or failed /
 * cancelled. The title record (or, for a series, the episode, or a title's
 * trailer) shows each step too, so the library agrees with the dock: against
 * the API, the server records the steps itself; on mocks, this patches them.
 * A trailer has its own slot, so it can upload beside the film.
 */
const AUTO_DISMISS_MS = 6000;

export default function UploadsProvider({ children }) {
  const [uploads, setUploads] = useState({});
  const handles = useRef(new Map());
  const timers = useRef(new Map());
  const queryClient = useQueryClient();

  const patch = useCallback((id, data) => {
    setUploads((all) => (all[id] ? { ...all, [id]: { ...all[id], ...data } } : all));
  }, []);

  const refreshTitles = useCallback(
    () => queryClient.invalidateQueries({ queryKey: titleQueries.all() }),
    [queryClient],
  );

  // A finished or cancelled upload leaves the dock on its own after a short
  // look; a failed one stays until dismissed, since it needs someone.
  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    handles.current.delete(id);
    setUploads((all) => {
      const next = { ...all };
      delete next[id];
      return next;
    });
  }, []);
  const dismissSoon = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.set(id, setTimeout(() => dismiss(id), AUTO_DISMISS_MS));
  }, [dismiss]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const start = useCallback(
    // `episodeId` targets one episode of a series; `kind: "trailer"` the
    // title's trailer; `title` is the dock's label.
    async ({ file, titleId, episodeId = null, kind = "video", title, meta = {} }) => {
      const trailer = kind === "trailer";
      const id = trailer ? trailerUploadId(titleId) : episodeId ?? titleId;
      const setVideo = async (video) => {
        if (serverTracksUploads) return;
        await (trailer ? setTitleTrailer(titleId, video) : episodeId ? setEpisodeVideo(titleId, episodeId, video) : setTitleVideo(titleId, video));
      };
      clearTimeout(timers.current.get(id));
      timers.current.delete(id);
      setUploads((all) => ({
        ...all,
        [id]: { id, titleId, episodeId, kind, title: trailer ? `${title} · trailer` : title, fileName: file.name, total: file.size, loaded: 0, speed: 0, status: "uploading", error: null },
      }));

      let direct;
      try {
        direct = await requestDirectUpload({ fileName: file.name, size: file.size, contentType: file.type, titleId, episodeId, kind });
      } catch (err) {
        // Nowhere to send it (uploads not connected, offline): the dock says why, the title is left as it was.
        patch(id, { status: "failed", error: err.message });
        return;
      }
      const { assetId } = direct;
      await setVideo({
        status: "uploading",
        assetId,
        fileName: file.name,
        size: file.size,
        duration: meta.duration ?? 0,
        width: meta.width ?? 0,
        height: meta.height ?? 0,
      });
      refreshTitles();

      const upload = createUpload(file, {
        onProgress: ({ loaded, speed }) => patch(id, { loaded, speed }),
        onError: async (err) => {
          const cancelled = err.code === "ABORTED";
          patch(id, { status: cancelled ? "cancelled" : "failed", error: err.message });
          if (cancelled) dismissSoon(id);
          await setVideo({ status: cancelled ? "none" : "failed" });
          refreshTitles();
        },
        onSuccess: async () => {
          patch(id, { status: "processing", loaded: file.size });
          await setVideo({ status: "processing" });
          refreshTitles();
          try {
            await waitForProcessing(assetId, { onProgress: (encoded) => patch(id, { encoded }) });
            patch(id, { status: "ready" });
            dismissSoon(id);
            await setVideo({ status: "ready" });
          } catch (err) {
            patch(id, { status: "failed", error: err?.message || "Encoding failed." });
            await setVideo({ status: "failed" });
          }
          refreshTitles();
        },
      }, direct);
      handles.current.set(id, upload);
      upload.start();
    },
    [patch, refreshTitles, dismissSoon],
  );

  const pause = useCallback((id) => { handles.current.get(id)?.pause(); patch(id, { status: "paused", speed: 0 }); }, [patch]);
  const resume = useCallback((id) => { handles.current.get(id)?.resume(); patch(id, { status: "uploading" }); }, [patch]);
  const cancel = useCallback((id) => handles.current.get(id)?.abort(), []);
  const active = Object.values(uploads).filter((u) => u.status === "uploading" || u.status === "paused");

  // Leaving the page kills a transfer; say so before it happens.
  useEffect(() => {
    if (!active.length) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active.length]);

  const value = useMemo(
    () => ({ uploads, list: Object.values(uploads), start, pause, resume, cancel, dismiss }),
    [uploads, start, pause, resume, cancel, dismiss],
  );

  return <UploadsContext.Provider value={value}>{children}</UploadsContext.Provider>;
}
