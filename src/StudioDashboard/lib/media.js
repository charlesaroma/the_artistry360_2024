/* Browser Media Helpers */

/**
 * Reads duration and resolution from a local video without uploading it.
 * Browsers cannot decode every container (MKV, some MOV); those resolve with
 * zeros and the provider fills the real values in after encoding.
 */
export function readVideoMeta(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    const done = (meta) => {
      URL.revokeObjectURL(url);
      resolve(meta);
    };
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () =>
      done({ duration: video.duration || 0, width: video.videoWidth, height: video.videoHeight });
    video.onerror = () => done({ duration: 0, width: 0, height: 0 });
    video.src = url;
  });
}

/**
 * Grabs `count` evenly spaced frames as small JPEGs, offered as poster
 * suggestions so a title never goes out without artwork.
 */
export async function captureFrames(file, count = 3, width = 480) {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.preload = "auto";
  video.src = url;

  try {
    await once(video, "loadeddata");
    const frames = [];
    const canvas = document.createElement("canvas");
    for (let i = 1; i <= count; i += 1) {
      video.currentTime = (video.duration * i) / (count + 1);
      await once(video, "seeked");
      canvas.width = width;
      canvas.height = Math.round((video.videoHeight / video.videoWidth) * width) || 270;
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(canvas.toDataURL("image/jpeg", 0.8));
    }
    return frames;
  } catch {
    return [];
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Downscales an image file to a JPEG data URL small enough to keep. */
export async function imageToDataUrl(file, maxWidth = 960) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, maxWidth / img.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function once(target, event, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${event} timed out`)), timeoutMs);
    target.addEventListener(event, () => { clearTimeout(t); resolve(); }, { once: true });
    target.addEventListener("error", () => { clearTimeout(t); reject(new Error("media error")); }, { once: true });
  });
}
