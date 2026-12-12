/* Images */

/**
 * What the photo pickers accept. HEIC/HEIF (iPhone photos) is listed too, so a Mac's file picker doesn't grey
 * them out; every photo is turned into a JPEG before it is kept (imageToDataUrl), so nothing else ever sees HEIC.
 */
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif";

/** An iPhone HEIC/HEIF photo. Some browsers give these no type at all, so the file name counts too. */
export const isHeic = (file) => /^image\/hei[cf](-sequence)?$/i.test(file.type) || /\.hei[cf]$/i.test(file.name ?? "");

/** A photo the pickers take: JPG, PNG, WebP, or an iPhone HEIC/HEIF. */
export const isAcceptedImage = (file) => /^image\/(jpeg|png|webp)$/.test(file.type) || isHeic(file);

/** Shown when this browser can't open a HEIC photo (Safari can; Chrome, Edge and Firefox can't). */
export const HEIC_UNSUPPORTED =
  "This is an iPhone HEIC photo, which this browser can't open. Upload it from Safari, or save it as a JPG first (on the iPhone: Settings › Camera › Formats › Most Compatible).";

/**
 * Downscales an image file to a JPEG data URL small enough to keep. A HEIC photo is converted to JPEG on the
 * way where the browser can read it (Safari); elsewhere this throws with HEIC_UNSUPPORTED as its message.
 */
export async function imageToDataUrl(file, maxWidth = 960) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch (err) {
      throw isHeic(file) ? new Error(HEIC_UNSUPPORTED) : err;
    }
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

/**
 * A thumbnail for a picked photo, before it is saved. Most files preview straight from the device; a HEIC one
 * is converted at once (most browsers can't show a raw HEIC), and the JPEG is kept as `prepared` so it
 * isn't converted twice. Throws like imageToDataUrl where the browser can't read HEIC.
 */
export async function previewOf(file, maxWidth = 960) {
  if (!isHeic(file)) return { url: URL.createObjectURL(file), prepared: null };
  const prepared = await imageToDataUrl(file, maxWidth);
  return { url: prepared, prepared };
}
