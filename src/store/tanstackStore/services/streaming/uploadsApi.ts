/* Video Upload Service */
import { ApiError, mockDelay } from "../api/mock";
import { http } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import type { Id } from "../api/types";
import { MAX_VIDEO_BYTES, VIDEO_ACCEPT } from "@/utils/streaming";

/**
 * The seam between the Studio and the video storage (DigitalOcean Spaces).
 *
 * Live: the API starts an upload for a slot (a film, an episode or a trailer)
 * and signs a link per part; the browser PUTs the file straight to Spaces in
 * parts of 32 MB or more, three at a time, so gigabytes never pass through
 * our Node server and pausing keeps what's sent. The API then puts the file
 * together and the encoder makes the HLS versions. The API sets each step on
 * the title itself (server/src/services/streaming/uploads.mjs).
 *
 * The mock keeps the same interface, so the Studio code is the same either way:
 *
 *   const upload = createUpload(file, { onProgress, onSuccess, onError }, direct);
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

/** What the API answers when an upload starts. */
export interface DirectUpload {
  assetId: string;
  partSize: number;
  partCount: number;
}

interface UploadStatus extends DirectUpload {
  status: "uploading" | "processing" | "ready" | "failed" | "cancelled";
  progress: number;
  error: string | null;
}

const admin = { realm: "admin" as const };
const uploadPath = (assetId: string) => `${routes.streamingUploads}/${assetId}`;

/** True when the API records each upload step on the title; the mock leaves that to the dock. */
export const serverTracksUploads = !useMockApi;

export function validateVideo(file: File | null | undefined) {
  if (!file) return "Choose a video file.";
  const extOk = /\.(mp4|mov|webm|mkv)$/i.test(file.name);
  if (!VIDEO_ACCEPT.includes(file.type) && !extOk) return "Use an MP4, MOV, WebM or MKV file.";
  if (file.size > MAX_VIDEO_BYTES) return "That file is over the 20 GB limit.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

const EXTENSION_TYPES: Record<string, string> = { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", mkv: "video/x-matroska" };
const contentTypeFor = (fileName: string) => EXTENSION_TYPES[fileName.split(".").pop()?.toLowerCase() ?? ""] ?? "video/mp4";

/** Asks the API for somewhere to send the bytes; the title's slot shows "uploading" from here. */
export async function requestDirectUpload({
  fileName,
  size,
  contentType = "",
  titleId,
  episodeId = null,
  kind = "video",
}: {
  fileName: string;
  size: number;
  contentType?: string;
  titleId: Id;
  episodeId?: Id | null;
  kind?: "video" | "trailer";
}): Promise<DirectUpload> {
  if (!useMockApi) {
    // A strict API treats `null` and "" as values, not as "left out": send only what is set,
    // and a content type even when the browser could not tell one (some .mkv/.mov files).
    const body = { titleId, kind, fileName, size, contentType: contentType || contentTypeFor(fileName), ...(episodeId ? { episodeId } : {}) };
    return http.post<DirectUpload>(routes.streamingUploads, body, admin);
  }
  await mockDelay(300);
  return { assetId: `ast_${Date.now().toString(36)}`, partSize: size, partCount: 1 };
}

export function createUpload(file: File, callbacks: UploadCallbacks = {}, direct?: DirectUpload) {
  return useMockApi || !direct ? mockUpload(file, callbacks) : partsUpload(file, direct, callbacks);
}

/* Live: parts straight to Spaces */

const CONCURRENCY = 3;
const SIGN_BATCH = 10;
// Part links last an hour; a fresh one is asked for well before that.
const LINK_FRESH_MS = 45 * 60 * 1000;
const RETRIES = 4;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** PUTs one part, reporting bytes as they go. Rejects with the status (0 for a network failure or an abort). */
function putPart(url: string, body: Blob, onBytes: (n: number) => void, track: (xhr: XMLHttpRequest | null) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    track(xhr);
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => onBytes(e.loaded);
    xhr.onload = () => {
      track(null);
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(Object.assign(new Error(`Spaces answered ${xhr.status}`), { status: xhr.status }));
    };
    xhr.onerror = () => {
      track(null);
      reject(Object.assign(new Error("The connection dropped."), { status: 0 }));
    };
    xhr.onabort = () => {
      track(null);
      reject(Object.assign(new Error("Stopped."), { status: 0, aborted: true }));
    };
    xhr.send(body);
  });
}

function partsUpload(file: File, { assetId, partSize, partCount }: DirectUpload, { onProgress, onSuccess, onError }: UploadCallbacks) {
  const total = file.size;
  const done = new Set<number>();
  const sending = new Map<number, number>(); // part -> bytes so far
  const requests = new Map<number, XMLHttpRequest>();
  const links = new Map<number, { url: string; at: number }>();
  let signing: Promise<void> | null = null;
  let running = false;
  let closed = false;
  let sample = { at: performance.now(), loaded: 0 };
  let speed = 0;

  const bytesOf = (n: number) => Math.min(partSize, total - (n - 1) * partSize);
  const loaded = () => [...done].reduce((sum, n) => sum + bytesOf(n), 0) + [...sending.values()].reduce((a, b) => a + b, 0);

  const report = () => {
    const now = performance.now();
    const bytes = loaded();
    if (now - sample.at >= 1000) {
      speed = Math.max(0, (bytes - sample.loaded) / ((now - sample.at) / 1000));
      sample = { at: now, loaded: bytes };
    }
    onProgress?.({ loaded: bytes, total, speed });
  };

  const waiting = () => Array.from({ length: partCount }, (_, i) => i + 1).filter((n) => !done.has(n) && !sending.has(n));
  const fresh = (n: number) => {
    const link = links.get(n);
    return link && Date.now() - link.at < LINK_FRESH_MS;
  };

  /** Signs this part and the next few that need it, one request at a time. */
  async function linkFor(n: number) {
    while (!fresh(n)) {
      if (!signing) {
        const partNumbers = [n, ...waiting().filter((m) => m !== n && !fresh(m))].slice(0, SIGN_BATCH);
        signing = http
          .post<{ partNumber: number; url: string }[]>(`${uploadPath(assetId)}/parts`, { partNumbers }, admin)
          .then((signed) => signed.forEach(({ partNumber, url }) => links.set(partNumber, { url, at: Date.now() })))
          .finally(() => {
            signing = null;
          });
      }
      await signing;
    }
    return links.get(n)!.url;
  }

  async function sendPart(n: number) {
    const body = file.slice((n - 1) * partSize, (n - 1) * partSize + bytesOf(n));
    for (let attempt = 0; ; attempt += 1) {
      sending.set(n, 0);
      try {
        const url = await linkFor(n);
        if (!running) throw Object.assign(new Error("Stopped."), { aborted: true });
        await putPart(url, body, (bytes) => {
          sending.set(n, bytes);
          report();
        }, (xhr) => (xhr ? requests.set(n, xhr) : requests.delete(n)));
        sending.delete(n);
        done.add(n);
        report();
        return;
      } catch (error) {
        sending.delete(n);
        const err = error as Error & { status?: number; aborted?: boolean };
        if (err.aborted || !running) throw err;
        // An expired or refused link: sign again. Anything else: wait a little and retry.
        links.delete(n);
        if (err instanceof ApiError || attempt >= RETRIES) throw err;
        await wait(1000 * 3 ** attempt);
      }
    }
  }

  async function lane() {
    while (running) {
      const n = waiting()[0];
      if (!n) return;
      await sendPart(n);
    }
  }

  async function fail(error: Error & { aborted?: boolean }) {
    if (closed) return;
    closed = true;
    running = false;
    requests.forEach((xhr) => xhr.abort());
    const message = error instanceof ApiError ? error.message : "The upload stopped: the connection to the video storage dropped.";
    await http.post(`${uploadPath(assetId)}/abort`, { failed: true, error: message.slice(0, 200) }, admin).catch(() => {});
    onError?.(error instanceof ApiError ? error : new ApiError(message, 502, { code: "upload_failed" }));
  }

  async function run() {
    if (running || closed) return;
    running = true;
    sample = { at: performance.now(), loaded: loaded() };
    try {
      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, partCount) }, lane));
    } catch (error) {
      if ((error as { aborted?: boolean }).aborted || !running) return; // paused or cancelled
      return fail(error as Error);
    }
    if (!running || closed || done.size < partCount) return;
    running = false;
    try {
      await http.post(`${uploadPath(assetId)}/complete`, undefined, admin);
      closed = true;
      onSuccess?.();
    } catch (error) {
      fail(error as Error);
    }
  }

  const stop = () => {
    running = false;
    requests.forEach((xhr) => xhr.abort());
  };

  return {
    start: run,
    resume: run,
    // What's in flight is dropped; finished parts stay in Spaces, so resuming carries on from them.
    pause: stop,
    abort: () => {
      if (closed) return;
      stop();
      closed = true;
      http.post(`${uploadPath(assetId)}/abort`, { failed: false }, admin).catch(() => {});
      onError?.(new ApiError("Upload cancelled.", 499, { code: "ABORTED" }));
    },
  };
}

/**
 * Mock transfer. Simulates 8 to 20 MB/s, capped so a demo never takes more
 * than about 40 seconds, with ticks that wobble like a real connection.
 */
function mockUpload(file: File, { onProgress, onSuccess, onError }: UploadCallbacks) {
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
 * Waits for the encode. Live, it asks the API every few seconds (a feature
 * film can take an hour or more) and reports how far along it is; the mock
 * finishes after a short wait.
 */
export async function waitForProcessing(
  assetId: string,
  { signal, onProgress }: { signal?: AbortSignal; onProgress?: (percent: number) => void } = {},
) {
  if (!useMockApi) {
    for (;;) {
      if (signal?.aborted) throw new ApiError("Stopped waiting.", 499, { code: "ABORTED" });
      let upload: UploadStatus;
      try {
        upload = await http.get<UploadStatus>(uploadPath(assetId), { ...admin, signal });
      } catch (error) {
        // Removed or replaced meanwhile: nothing to wait for.
        if (error instanceof ApiError && error.status === 404) throw new ApiError("This video was removed.", 404, { code: "upload_gone" });
        await wait(10_000);
        continue;
      }
      if (upload.status === "ready") return { assetId, status: "ready" as const };
      if (upload.status === "failed" || upload.status === "cancelled") throw new ApiError(upload.error ?? "Encoding failed.", 422, { code: "encode_failed" });
      onProgress?.(upload.progress);
      await wait(5000);
    }
  }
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
