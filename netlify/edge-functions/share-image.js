/* Share Image (Netlify Edge Function) */

/**
 * The picture in a link preview. WhatsApp, Facebook and X ignore a photo that is kept as image data
 * (`data:image/jpeg;base64,…`, how photos are stored today), so a shared link to a participant, a campaign or an
 * event showed no picture. The preview tags point at these addresses instead (src/seo/seo.js, previewImage):
 *
 *   /share/img/contestant/<campaignId>/<participantId>.jpg   the participant's own photo
 *   /share/img/campaign/<campaignId>.jpg                      the campaign's picture
 *   /share/img/event/<articleId>.jpg                          a News & Events post's picture
 *
 * It reads the record from the public API (SEO_API_BASE, else production), decodes the stored image and serves it
 * as a normal image, with its real type. Only JPEG, PNG and WebP are served (never SVG). An image that is already
 * an https link is redirected to. Ids are checked, answers are cached for a day (the tags carry ?v= so a changed
 * photo is fetched again), and any problem is a plain 404 or 502, never an HTML page.
 */
import { DEFAULT_API } from "../../src/seo/seo.js";

const ID = "([A-Za-z0-9_-]{1,64})";
const ROUTES = [
  { re: new RegExp(`^/share/img/contestant/${ID}/${ID}\\.jpg$`), kind: "contestant" },
  { re: new RegExp(`^/share/img/campaign/${ID}\\.jpg$`), kind: "campaign" },
  { re: new RegExp(`^/share/img/event/${ID}\\.jpg$`), kind: "event" },
];
const DATA = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/;

const apiBase = () => {
  const set = globalThis.Netlify?.env?.get?.("SEO_API_BASE");
  return String(!set || set === "catalog" ? DEFAULT_API : set).replace(/\/+$/, "");
};

const plain = (status, cache = "public, max-age=300") => new Response(status === 404 ? "Not found" : "Bad gateway", { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": cache } });

// Public records are kept for a few minutes (and the last good copy for an hour if the API is slow or down), so a
// shared link is not left with a generic preview by one slow moment: a campaign comes with every participant's
// photo (over 1 MB), and the crawlers of WhatsApp, Facebook and X often ask within seconds of each other.
const records = new Map(); // url -> { at, data }
async function fetchData(url) {
  const hit = records.get(url);
  if (hit && Date.now() - hit.at < 5 * 60_000) return hit.data;
  try {
    const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`The API answered ${res.status}`);
    const data = (await res.json()).data ?? null;
    if (records.size >= 24) records.delete(records.keys().next().value);
    records.set(url, { at: Date.now(), data });
    return data;
  } catch (error) {
    if (hit && Date.now() - hit.at < 60 * 60_000) return hit.data;
    throw error;
  }
}

const record = (path) => fetchData(`${apiBase()}/api/v1/${path}`);

/** The stored picture for this address, or null. */
async function pictureOf(kind, a, b) {
  if (kind === "event") return (await record(`content/events/${encodeURIComponent(a)}`))?.image ?? null;
  const data = await record(`voting/campaigns/${encodeURIComponent(a)}`);
  if (!data) return null;
  if (kind === "campaign") return data.campaign?.image ?? null;
  return data.participants?.find((p) => p.id === b)?.photo ?? null;
}

export function decodeDataImage(value) {
  const m = DATA.exec(String(value ?? ""));
  if (!m) return null;
  try {
    const binary = atob(m[2].replace(/\s+/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.length > 100 ? { type: m[1], bytes } : null;
  } catch {
    return null;
  }
}

export default async function shareImage(request) {
  const { pathname } = new URL(request.url);
  let match = null;
  for (const r of ROUTES) {
    const m = r.re.exec(pathname);
    if (m) { match = { kind: r.kind, a: m[1], b: m[2] }; break; }
  }
  if (!match || !["GET", "HEAD"].includes(request.method)) return plain(404);

  let picture;
  try {
    picture = await pictureOf(match.kind, match.a, match.b);
  } catch {
    return plain(502, "no-store");
  }
  if (!picture) return plain(404);

  // Already a link: use it as it is (https only).
  if (/^https:\/\//i.test(picture)) return new Response(null, { status: 302, headers: { location: picture, "cache-control": "public, max-age=3600" } });

  const image = decodeDataImage(picture);
  if (!image) return plain(404);
  return new Response(request.method === "HEAD" ? null : image.bytes, {
    headers: {
      "content-type": image.type,
      "content-length": String(image.bytes.length),
      "cache-control": "public, max-age=86400",
      "x-content-type-options": "nosniff",
    },
  });
}

export const config = { path: "/share/img/*" };
