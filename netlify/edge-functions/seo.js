/* SEO (Netlify Edge Function) */

/**
 * Link previews (WhatsApp, Facebook, X, iMessage, LinkedIn) come from
 * crawlers that read the first HTML and never run JavaScript, so a
 * single-page app shows one generic card for every link. This runs before
 * the page is sent and writes the page's own title, description, canonical,
 * image and structured data into <head>, from src/seo/seo.js (the same code
 * the app uses). A shared campaign shows its poster and "Vote: …"; a
 * contestant's own link (?contestant=…) shows their photo and "Vote for …".
 * Everyone gets the same HTML, crawler or not; the app itself is unchanged.
 *
 * Data: the public API (public GETs only): SEO_API_BASE, else the production
 * API. SEO_API_BASE=catalog reads /seo/catalog.json (the demo seed, written by
 * scripts/seo-catalog.mjs) for local demos. See docs/18-seo.md.
 *
 * Search engines also read the status: an address the site does not have, or
 * an id the API says does not exist, answers 404 (with the app shell, so a
 * visitor still sees the site's own Not-found page) instead of a 200 that
 * Google files as a soft 404. A failed lookup never causes a 404.
 */
import { articleSeo, campaignSeo, contestantSeo, DEFAULT_API, headTags, isKnownPath, notFoundSeo, pageSeo, profileSeo, SITE, STATIC_PAGES, ticketSeo } from "../../src/seo/seo.js";

const TTL = 5 * 60 * 1000;
let cached = null; // { at, catalog }

export default async function seo(request, context) {
  const url = new URL(request.url);
  // /about/ and /about are one page.
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) return permanent(`${url.pathname.replace(/\/+$/, "") || "/"}${url.search}`, url);
  const response = await context.next();
  if (url.pathname.startsWith("/payment/return/")) return framableBySelf(response);
  if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response;

  let meta = null;
  try {
    meta = await metaFor(url);
  } catch {
    // No data: the page keeps the default card rather than failing.
  }
  if (!meta) return response;
  if (meta.redirect) return permanent(meta.redirect, url);

  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  if (meta.noindex) headers.set("x-robots-tag", "noindex");
  return new Response(withHead(html, meta, url.origin), { status: meta.status ?? response.status, headers });
}

// Every page; files skip it.
export const config = {
  path: "/*",
  // Files skip it, including Google's ownership file (/google….html) and any other real .html file.
  excludedPath: ["/*.html", "/assets/*", "/share/*", "/seo/*", "/brand/*", "/*.png", "/*.jpg", "/*.ico", "/*.svg", "/*.webmanifest", "/*.xml", "/*.txt", "/*.json", "/*.js", "/*.css"],
};

/**
 * PesaPal's return page loads inside the site's own PesaPal window, so it
 * alone may be framed, and only by this site (every other page: never,
 * public/_headers). Never indexed.
 */
function framableBySelf(response) {
  const headers = new Headers(response.headers);
  headers.set("x-frame-options", "SAMEORIGIN");
  headers.set("content-security-policy", "frame-ancestors 'self'");
  headers.set("x-robots-tag", "noindex");
  return new Response(response.body, { status: response.status, headers });
}

/** A permanent redirect to a path on this site. */
function permanent(path, url) {
  return new Response(null, { status: 301, headers: { location: new URL(path, url.origin).toString(), "cache-control": "public, max-age=3600" } });
}

// An id that only differs in letter case is the same page: send it to the record's own id.
const wrongCase = (record, id) => Boolean(record?.id) && record.id !== id && String(record.id).toLowerCase() === id.toLowerCase();

/** The page's meta: a fixed page, a detail page from its data, a 404, or the default card. */
export async function metaFor(url) {
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const fixed = pageSeo(path);
  if (fixed) return fixed;
  // A page the site does not have: a real 404.
  if (!isKnownPath(path)) return { ...notFoundSeo(path), status: 404 };

  const [, section, id, extra] = path.split("/");
  if (id && !extra) {
    if (section === "voting") {
      const c = await lookup(url, "campaigns", id);
      if (c === null) return { ...notFoundSeo(path), status: 404 };
      if (wrongCase(c, id)) return { redirect: `/voting/${encodeURIComponent(c.id)}${url.search}` };
      const p = c.participants?.find((x) => x.id === url.searchParams.get("contestant"));
      if (p) return contestantSeo(c, p);
      return campaignSeo(c);
    } else if (section === "profile") {
      const p = await lookup(url, "profiles", id);
      if (p === null) return { ...notFoundSeo(path), status: 404 };
      if (wrongCase(p, id)) return { redirect: `/profile/${encodeURIComponent(p.id)}` };
      return profileSeo(p);
    } else if (section === "tickets") {
      const t = await lookup(url, "tickets", id);
      if (t === null) return { ...notFoundSeo(path), status: 404 };
      if (wrongCase(t, id)) return { redirect: `/tickets/${encodeURIComponent(t.id)}${url.search}` };
      return ticketSeo(t);
    } else if (section === "events" || section === "news") {
      const a = await lookup(url, "articles", id);
      if (a === null) return { ...notFoundSeo(path), status: 404 };
      // /news/:id is the same page as /events/:id; one address, in the record's own case.
      if (section === "news" || wrongCase(a, id)) return { redirect: `/events/${encodeURIComponent(a.id)}` };
      return articleSeo(a);
    }
  }
  // Known but with nothing of its own to say: the home card, pointing at this address.
  return { ...pageSeo("/"), title: STATIC_PAGES["/"].title || SITE, path, jsonLd: [] };
}

// API paths per kind (docs/12-backend-integration.md); public fields only.
const API = {
  campaigns: (id) => `voting/campaigns/${id}`,
  profiles: (id) => `talent/profiles/${id}`,
  articles: (id) => `content/events/${id}`,
  tickets: (id) => `tickets/events/${id}`,
};

/** The API the edge reads: SEO_API_BASE, else production. "catalog" (local demos) means the seed catalogue instead. */
const apiBase = () => {
  const set = globalThis.Netlify?.env?.get?.("SEO_API_BASE");
  return set === "catalog" ? "" : String(set || DEFAULT_API).replace(/\/+$/, "");
};

/**
 * One public record. `null` means the API says there is no such page (a 404); anything else going wrong
 * (a 5xx, no connection) throws, so the page is served as usual rather than wrongly turned into a 404.
 */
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

async function lookup(url, kind, id) {
  const api = apiBase();
  if (api) {
    const data = await fetchData(`${api}/api/v1/${API[kind](encodeURIComponent(id))}`);
    if (!data) return null;
    // A campaign comes with its contestants, for contestant links.
    return kind === "campaigns" ? (data.campaign ? { ...data.campaign, participants: data.participants ?? [] } : null) : data;
  }
  if (!cached || Date.now() - cached.at > TTL) {
    const res = await fetch(new URL("/seo/catalog.json", url.origin));
    cached = { at: Date.now(), catalog: res.ok ? await res.json() : {} };
  }
  return cached.catalog[kind]?.[id] ?? null;
}

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Swaps the default <title> and every data-seo tag for the page's own. */
export function withHead(html, meta, origin) {
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    ...headTags(meta, origin).map((t) =>
      t.json
        ? `<script data-seo type="application/ld+json">${JSON.stringify(t.json).replace(/</g, "\\u003c")}</script>`
        : `<${t.tag} data-seo ${Object.entries(t.attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(" ")} />`,
    ),
  ].join("\n    ");
  const stripped = html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
    .replace(/<script data-seo[\s\S]*?<\/script>\s*/gi, "")
    .replace(/<(?:meta|link)\s+data-seo[^>]*>\s*/gi, "");
  return stripped.replace(/<\/head>/i, `    ${tags}\n  </head>`);
}
