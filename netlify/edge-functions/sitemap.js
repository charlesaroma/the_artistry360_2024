/* Sitemap (Netlify Edge Function) */

/**
 * /sitemap.xml, built from what is really published, so Google is only ever told about pages that exist.
 * (It used to be written at build time from the demo seed, which listed campaigns, events and tickets
 * that were never real: Search Console filed them as "Discovered, currently not indexed" and soft 404s.)
 *
 * Fixed pages come from src/seo/seo.js; campaigns, talent, events and tickets on sale come from the public API
 * (SEO_API_BASE, else production). Cached for an hour. If the API cannot be reached, the fixed pages are still
 * listed and nothing made up is: a short sitemap is always better than a wrong one.
 */
import { DEFAULT_API, STATIC_PAGES } from "../../src/seo/seo.js";

const TTL = 60 * 60 * 1000;
let cached = null; // { at, xml }

const apiBase = () => {
  const set = globalThis.Netlify?.env?.get?.("SEO_API_BASE");
  return String(!set || set === "catalog" ? DEFAULT_API : set).replace(/\/+$/, "");
};
const siteUrl = () => String(globalThis.Netlify?.env?.get?.("SITE_URL") || "https://theartistry360.com").replace(/\/+$/, "");

async function get(path) {
  const res = await fetch(`${apiBase()}/api/v1/${path}`, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return (await res.json()).data;
}

/** Each list on its own, so one failing leaves the others in. */
async function section(load) {
  try {
    return await load();
  } catch {
    return [];
  }
}

/** Talent comes a page at a time. */
async function allProfiles() {
  const out = [];
  for (let page = 1; page <= 40; page++) {
    const data = await get(`talent/profiles?page=${page}`);
    out.push(...(data?.items ?? []));
    if (!data || page >= (data.pageCount ?? 1)) break;
  }
  return out;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function buildSitemap() {
  const [campaigns, profiles, events, tickets] = await Promise.all([
    section(() => get("voting/campaigns")),
    section(allProfiles),
    section(() => get("content/events")),
    section(() => get("tickets/events")),
  ]);
  const entries = [
    ...Object.keys(STATIC_PAGES).map((path) => ({ path })),
    ...campaigns.filter((c) => (c.publishStatus ?? "published") === "published").map((c) => ({ path: `/voting/${c.id}`, at: c.updatedAt })),
    ...profiles.map((p) => ({ path: `/profile/${p.id}`, at: p.updatedAt })),
    ...events.map((e) => ({ path: `/events/${e.id}`, at: e.updatedAt })),
    // A closed ticket keeps its page but is not worth a crawl.
    ...tickets.filter((t) => t.status === "On sale").map((t) => ({ path: `/tickets/${t.id}`, at: t.updatedAt })),
  ];
  const site = siteUrl();
  const rows = entries.map((e) => `  <url><loc>${esc(`${site}${e.path}`)}</loc>${e.at ? `<lastmod>${esc(new Date(e.at).toISOString().slice(0, 10))}</lastmod>` : ""}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

export default async function sitemap() {
  if (!cached || Date.now() - cached.at > TTL) cached = { at: Date.now(), xml: await buildSitemap() };
  return new Response(cached.xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

export const config = { path: "/sitemap.xml" };
