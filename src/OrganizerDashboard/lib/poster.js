/* Posters */
// "Vote for me" posters drawn on a canvas in the browser, to share on
// WhatsApp Status, Instagram and Facebook: the contestant's photo, name and
// number, the campaign, a QR code to the vote page, and the logo. Nothing is
// uploaded; the file is made on the device.
import { qrDataUrl } from "@/utils/qr";

const BRAND = "#f67d12";
const INK = "#faf7f2";
const BG = "#0b0a09";
const LOGO = "/brand/logo/png/artistry360-logo-horizontal-on-dark-600px.png";
export const FORMATS = { story: { w: 1080, h: 1920, label: "Status / Story" }, square: { w: 1080, h: 1080, label: "Square post" } };

function load(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Remote photos (https) must allow CORS, or the canvas can't be saved.
    if (!src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Draws an image to fill a box, cropped from the centre (top-weighted for faces). */
function cover(ctx, img, x, y, w, h, focusY = 0.3) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, Math.max(0, (img.height - sh) * focusY), sw, sh, x, y, w, h);
}

/** Wraps text into at most `max` lines at this width; the last is cut with an ellipsis. */
function lines(ctx, text, width, max) {
  const words = String(text).split(/\s+/);
  const out = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= width) cur = next;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  if (out.length > max) {
    out.length = max;
    out[max - 1] = `${out[max - 1].replace(/\s*\S*$/, "")}…`;
  }
  return out;
}

/**
 * A poster as a PNG blob.
 *   kind "contestant": { photo, name, number, campaign, link }
 *   kind "campaign":   { photo (banner), campaign, dates, link }
 */
export async function drawPoster({ kind = "contestant", format = "story", photo, name, number, campaign, dates, link }) {
  const { w, h } = FORMATS[format];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  await document.fonts?.load?.("700 64px Quicksand");
  const [img, qr, logo] = await Promise.all([photo ? load(photo).catch(() => null) : null, qrDataUrl(link, 600).then(load), load(LOGO).catch(() => null)]);

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);
  const photoH = format === "story" ? Math.round(h * 0.62) : h;
  if (img) cover(ctx, img, 0, 0, w, photoH);
  // Fade the photo into the dark panel so the words always read.
  const fade = ctx.createLinearGradient(0, photoH * (format === "story" ? 0.55 : 0.35), 0, photoH);
  fade.addColorStop(0, "rgba(11,10,9,0)");
  fade.addColorStop(1, "rgba(11,10,9,0.96)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, photoH);

  const pad = 72;
  const qrSize = format === "story" ? 300 : 230;
  let y = format === "story" ? photoH - 40 : h - qrSize - pad - 250;
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = BRAND;
  ctx.font = `700 ${format === "story" ? 64 : 52}px Quicksand, sans-serif`;
  ctx.fillText(kind === "contestant" ? "VOTE FOR ME" : "VOTE NOW", pad, y);
  y += format === "story" ? 110 : 84;

  ctx.fillStyle = INK;
  ctx.font = `700 ${format === "story" ? 104 : 80}px Quicksand, sans-serif`;
  for (const l of lines(ctx, kind === "contestant" ? name : campaign, w - pad * 2, 2)) {
    ctx.fillText(l, pad, y);
    y += format === "story" ? 112 : 88;
  }

  ctx.fillStyle = "rgba(250,247,242,0.75)";
  ctx.font = `600 ${format === "story" ? 44 : 36}px Quicksand, sans-serif`;
  const sub = kind === "contestant" ? `No. ${number} · ${campaign}` : dates || "";
  for (const l of lines(ctx, sub, w - pad * 2, 2)) {
    ctx.fillText(l, pad, y);
    y += format === "story" ? 58 : 48;
  }

  // QR in a white tile, bottom left; the logo and "Scan to vote" beside it.
  const qx = pad;
  const qy = h - pad - qrSize;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(qx - 16, qy - 16, qrSize + 32, qrSize + 32, 24);
  ctx.fill();
  ctx.drawImage(qr, qx, qy, qrSize, qrSize);
  ctx.fillStyle = INK;
  ctx.font = `700 ${format === "story" ? 48 : 38}px Quicksand, sans-serif`;
  ctx.fillText("Scan to vote", qx + qrSize + 56, qy + (format === "story" ? 90 : 70));
  ctx.fillStyle = "rgba(250,247,242,0.7)";
  ctx.font = `500 ${format === "story" ? 30 : 26}px Quicksand, sans-serif`;
  ctx.fillText(link.replace(/^https?:\/\//, ""), qx + qrSize + 56, qy + (format === "story" ? 140 : 110), w - (qx + qrSize + 56) - pad);
  if (logo) {
    const lw = format === "story" ? 380 : 300;
    ctx.drawImage(logo, qx + qrSize + 56, qy + qrSize - lw * (logo.height / logo.width), lw, lw * (logo.height / logo.width));
  }

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The poster couldn't be made."))), "image/png"));
}

/** Saves a blob as a file on the device. */
export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
