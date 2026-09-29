/* Uploads Provider */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { setTitleVideo } from "@/store/tanstackStore/services/streaming/titlesApi";
import { createUpload, requestDirectUpload, waitForProcessing } from "@/store/tanstackStore/services/streaming/uploadsApi";
import { UploadsContext } from "./UploadsContext";

/**
 * Owns every video transfer in the Studio. It sits in the Studio shell, so an
 * upload outlives the modal that started it and the module you were on: close
 * the wizard, go edit a news post, and the dock keeps counting.
 *
 * Each upload moves: uploading <-> paused -> processing -> ready, or failed /
 * cancelled. The title record is patched at each step, so the library shows
 * the same state as the dock.
 */
export default function UploadsProvider({ children }) {
  const [uploads, setUploads] = useState({});
  const handles = useRef(new Map());
  const queryClient = useQueryClient();

  const patch = useCallback((id, data) => {
    setUploads((all) => (all[id] ? { ...all, [id]: { ...all[id], ...data } } : all));
  }, []);

  const refreshTitles = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["studio", "streaming-titles"] }),
    [queryClient],
  );

  const start = useCallback(
    async ({ file, titleId, title, meta = {} }) => {
      const id = titleId;
      setUploads((all) => ({
        ...all,
        [id]: { id, titleId, title, fileName: file.name, total: file.size, loaded: 0, speed: 0, status: "uploading", error: null },
      }));

      const { assetId } = await requestDirectUpload({ fileName: file.name, size: file.size });
      await setTitleVideo(titleId, {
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
          await setTitleVideo(titleId, { status: cancelled ? "none" : "failed" });
          refreshTitles();
        },
        onSuccess: async () => {
          patch(id, { status: "processing", loaded: file.size });
          await setTitleVideo(titleId, { status: "processing" });
          refreshTitles();
          try {
            await waitForProcessing(assetId);
            patch(id, { status: "ready" });
            await setTitleVideo(titleId, { status: "ready" });
          } catch {
            patch(id, { status: "failed", error: "Encoding failed." });
            await setTitleVideo(titleId, { status: "failed" });
          }
          refreshTitles();
        },
      });
      handles.current.set(id, upload);
      upload.start();
    },
    [patch, refreshTitles],
  );

  const pause = useCallback((id) => { handles.current.get(id)?.pause(); patch(id, { status: "paused", speed: 0 }); }, [patch]);
  const resume = useCallback((id) => { handles.current.get(id)?.resume(); patch(id, { status: "uploading" }); }, [patch]);
  const cancel = useCallback((id) => handles.current.get(id)?.abort(), []);
  const dismiss = useCallback((id) => {
    handles.current.delete(id);
    setUploads((all) => {
      const next = { ...all };
      delete next[id];
      return next;
    });
  }, []);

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
