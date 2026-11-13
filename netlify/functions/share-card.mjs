/* Share Card Image (Netlify Function) */

/**
 * /share/card/contestant/<campaignId>/<participantId>.jpg: the 1200 × 630 card a shared participant link shows
 * (netlify/shared/participant-card.js draws it). The preview tags point og:image here with ?v=<version of the
 * photo>, so each version is drawn once and then served from Netlify's CDN; a new photo means a new URL, which
 * apps fetch afresh.
 *
 * If anything goes wrong (no such participant, a photo that cannot be drawn, the engine failing), it answers with
 * the participant's plain photo (/share/img/…, netlify/edge-functions/share-image.js), or the site's default card,
 * so a link preview is never left without a picture.
 *
 * A Function, not an Edge Function: drawing and encoding the image takes far more than the edge's ~50 ms CPU
 * budget per request.
 */
import { renderParticipantCard, dataUrl } from "../shared/participant-card.js";

const API = (globalThis.process?.env?.SEO_API_BASE || "https://api.theartistry360.com").replace(/\/+$/, "");
const ID = "([A-Za-z0-9_-]{1,64})";
const ROUTE = new RegExp(`^/share/card/contestant/${ID}/${ID}\\.jpg$`);
const DATA = /^data:(image\/(?:jpeg|png));base64,/i;

// The last good copy of a campaign (it carries every participant's photo: over 1 MB), so one slow moment of the API
// does not cost the preview its card.
const records = new Map();
async function campaignData(id) {
  const key = `${API}/api/v1/voting/campaigns/${encodeURIComponent(id)}`;
  const hit = records.get(key);
  if (hit && Date.now() - hit.at < 5 * 60_000) return { status: 200, data: hit.data };
  try {
    const res = await fetch(key, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return { status: res.status, data: null };
    const data = (await res.json()).data ?? null;
    if (records.size >= 8) records.delete(records.keys().next().value);
    records.set(key, { at: Date.now(), data });
    return { status: 200, data };
  } catch {
    return hit ? { status: 200, data: hit.data } : { status: 504, data: null };
  }
}

const day = (iso) => {
  const d = new Date(`${String(iso ?? "").slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export default async function shareCard(request) {
  const url = new URL(request.url);
  const m = ROUTE.exec(url.pathname);
  const fallback = (to) => Response.redirect(new URL(to, url.origin), 302);
  if (!m) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const [, campaignId, participantId] = m;
  const plain = `/share/img/contestant/${campaignId}/${participantId}.jpg`;

  try {
    const found = await campaignData(campaignId);
    if (found.status !== 200) return fallback(found.status === 404 ? "/share/theartistry360-card-v2.jpg" : plain);
    const { campaign, participants = [] } = found.data ?? {};
    const p = participants.find((x) => x.id === participantId);
    if (!campaign || !p?.photo) return fallback("/share/theartistry360-card-v2.jpg");

    // The photo as a data URL: already one, or fetched from its https link.
    let photo = p.photo;
    if (/^https:\/\//i.test(photo)) {
      const r = await fetch(photo, { signal: AbortSignal.timeout(9000) });
      const type = (r.headers.get("content-type") ?? "").split(";")[0];
      if (!r.ok || !/^image\/(jpeg|png)$/.test(type)) return fallback(plain);
      photo = dataUrl(await r.arrayBuffer(), type);
    }
    if (!DATA.test(photo)) return fallback(plain); // WebP and the like: serve the plain photo instead

    const load = async (path) => {
      const r = await fetch(new URL(path, url.origin));
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      return r.arrayBuffer();
    };
    const jpg = await renderParticipantCard({ name: p.fullName, campaign: campaign.title, closes: day(campaign.endDate), photo }, load);
    return new Response(jpg, {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=86400",
        // Each photo version is a different URL, so the CDN can keep it for good.
        "netlify-cdn-cache-control": "public, durable, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return fallback(plain);
  }
}

export const config = { path: "/share/card/*" };
