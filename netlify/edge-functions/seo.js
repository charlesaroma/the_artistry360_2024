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
 * Data: the API when SEO_API_BASE is set (public GETs only), otherwise
 * /seo/catalog.json, written at build time from the seed
 * (scripts/seo-catalog.mjs). See docs/18-seo.md.
 */
import { articleSeo, campaignSeo, contestantSeo, headTags, pageSeo, profileSeo, SITE, STATIC_PAGES, ticketSeo } from "../../src/seo/seo.js";

const TTL = 5 * 60 * 1000;
let cached = null; // { at, catalog }

export default async function seo(request, context) {
  const url = new URL(request.url);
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

  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  if (meta.noindex) headers.set("x-robots-tag", "noindex");
  return new Response(withHead(html, meta, url.origin), { status: response.status, headers });
}

// Every page; files skip it.
export const config = {
  path: "/*",
  excludedPath: ["/assets/*", "/share/*", "/seo/*", "/brand/*", "/*.png", "/*.jpg", "/*.ico", "/*.svg", "/*.webmanifest", "/*.xml", "/*.txt", "/*.json", "/*.js", "/*.css"],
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

/** The page's meta: a fixed page, a detail page from its data, or the default card. */
export async function metaFor(url) {
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  const fixed = pageSeo(path);
  if (fixed) return fixed;

  const [, section, id, extra] = path.split("/");
  if (id && !extra) {
    if (section === "voting") {
      const c = await lookup(url, "campaigns", id);
      const p = c && c.participants?.find((x) => x.id === url.searchParams.get("contestant"));
      if (p) return contestantSeo(c, p);
      if (c) return campaignSeo(c);
    } else if (section === "profile") {
      const p = await lookup(url, "profiles", id);
      if (p) return profileSeo(p);
    } else if (section === "tickets") {
      const t = await lookup(url, "tickets", id);
      if (t) return ticketSeo(t);
    } else if (section === "events" || section === "news") {
      const a = await lookup(url, "articles", id);
      if (a) return articleSeo(a);
    }
  }
  // Unknown id or address: the home card, pointing at this address. Not
  // noindex here: the app decides (an unknown id redirects to its list).
  return { ...pageSeo("/"), title: STATIC_PAGES["/"].title || SITE, path, jsonLd: [] };
}

// API paths per kind (docs/12-backend-integration.md); public fields only.
const API = {
  campaigns: (id) => `voting/campaigns/${id}`,
  profiles: (id) => `talent/profiles/${id}`,
  articles: (id) => `content/events/${id}`,
  tickets: (id) => `tickets/events/${id}`,
};

async function lookup(url, kind, id) {
  const api = globalThis.Netlify?.env?.get?.("SEO_API_BASE");
  if (api) {
    const res = await fetch(`${api.replace(/\/+$/, "")}/api/v1/${API[kind](encodeURIComponent(id))}`, { headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const { data } = await res.json();
    // A campaign comes with its contestants, for contestant links.
    return kind === "campaigns" ? (data?.campaign ? { ...data.campaign, participants: data.participants ?? [] } : null) : (data ?? null);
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
