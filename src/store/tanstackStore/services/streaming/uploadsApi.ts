/* Video Upload Service */
import { ApiError, mockDelay } from "../api/mock";
import { useMockApi } from "../api/config";
import { MAX_VIDEO_BYTES, VIDEO_ACCEPT } from "@/utils/streaming";

/**
 * The seam between the Studio and the video provider (MOU 4.3: Cloudflare
 * Stream, Mux or Bunny, chosen in Phase 1).
 *
 * The real flow: the API asks the provider for a one-time direct-upload URL,
 * and the browser sends the file straight there with tus (resumable, 50 MB
 * chunks), so gigabytes never pass through our Node server. The provider then
 * encodes HLS renditions and calls our webhook when the asset is ready.
 *
 * The mock below keeps that exact interface, so the Studio code does not
 * change when the real transport lands:
 *
 *   const upload = createUpload(file, { onProgress, onSuccess, onError });
 *   upload.start(); upload.pause(); upload.resume(); upload.abort();
 */

export interface UploadProgress {
  loaded: number;
  total: number;
  speed: number;
}

export interface UploadCallbacks {
  onProgress?: (progress: UploadProgress) => void;
  onSuccess?: () => void;
  onError?: (error: ApiError) => void;
}

export function validateVideo(file: File | null | undefined) {
  if (!file) return "Choose a video file.";
  const extOk = /\.(mp4|mov|webm|mkv)$/i.test(file.name);
  if (!VIDEO_ACCEPT.includes(file.type) && !extOk) return "Use an MP4, MOV, WebM or MKV file.";
  if (file.size > MAX_VIDEO_BYTES) return "That file is over the 20 GB limit.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

/**
 * Asks the API for somewhere to send the bytes. Against the real API this
 * refuses until uploads go to the video provider, so no pretend upload ever
 * marks a title's video ready.
 */
export async function requestDirectUpload({ fileName, size }: { fileName: string; size: number }) {
  if (!useMockApi) throw new ApiError("Video uploads aren't connected yet. The rest of the title saves as normal.", 503, { code: "uploads_not_connected" });
  await mockDelay(300);
  return { assetId: `ast_${Date.now().toString(36)}`, uploadUrl: `mock://uploads/${encodeURIComponent(fileName)}`, size };
}

/**
 * Mock transfer. Simulates 8 to 20 MB/s, capped so a demo never takes more
 * than about 40 seconds, with ticks that wobble like a real connection.
 */
export function createUpload(file: File, { onProgress, onSuccess, onError }: UploadCallbacks = {}) {
  const total = file.size;
  const bytesPerSecond = (8 + Math.random() * 12) * 1024 ** 2;
  const seconds = Math.min(40, Math.max(6, total / bytesPerSecond));
  const perTick = total / (seconds * 4); // 250 ms ticks
  let loaded = 0;
  let timer: ReturnType<typeof setInterval> | null = null;
  let lastTick = 0;

  const tick = () => {
    const now = performance.now();
    const step = perTick * (0.6 + Math.random() * 0.8);
    loaded = Math.min(total, loaded + step);
    const speed = lastTick ? step / ((now - lastTick) / 1000) : step * 4;
    lastTick = now;
    onProgress?.({ loaded, total, speed });
    if (loaded >= total) {
      if (timer) clearInterval(timer);
      timer = null;
      onSuccess?.();
    }
  };

  const run = () => {
    if (timer) return;
    lastTick = 0;
    timer = setInterval(tick, 250);
  };

  return {
    start: run,
    resume: run,
    pause: () => {
      if (timer) clearInterval(timer);
      timer = null;
    },
    abort: () => {
      if (timer) clearInterval(timer);
      timer = null;
      onError?.(new ApiError("Upload cancelled.", 499, { code: "ABORTED" }));
    },
  };
}

/**
 * Encoding status for an asset. The mock finishes after a short wait; the
 * real API answers from the provider's webhook.
 */
export async function waitForProcessing(assetId: string, { signal }: { signal?: AbortSignal } = {}) {
  const ms = 4000 + Math.random() * 4000;
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new ApiError("Stopped waiting.", 499, { code: "ABORTED" }));
    });
  });
  return { assetId, status: "ready" as const };
}
