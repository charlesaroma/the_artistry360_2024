/* SEO Catalogue */
// Runs before every build (npm "prebuild"). Writes:
// - public/seo/catalog.json, from the seed data: the public fields a link preview needs for each
//   published campaign, talent profile and article. Only for local demos now (SEO_API_BASE=catalog):
//   the edge function reads the live API by default (docs/18-seo.md).
// - public/sitemap.xml: the fixed pages only. The real sitemap, with the live campaigns, talent, events and
//   tickets, is served by netlify/edge-functions/sitemap.js. The demo seed is never listed: those pages do not exist.
// - public/robots.txt.
// Then it checks every route in src/routes/SiteRoutes.jsx is one the edge treats as a real page (isKnownPath);
// otherwise that page would answer 404 to Google.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { votingCampaignsSeed } from "../src/data/votingCampaigns.js";
import { contestantsSeed } from "../src/data/votingParticipants.js";
import { talentSeed } from "../src/data/talent.js";
import { newsEventsData } from "../src/data/studioNews.js";
import { ticketEventsSeed } from "../src/data/tickets.js";
import { isKnownPath, PRIVATE_PREFIXES, STATIC_PAGES } from "../src/seo/seo.js";

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const byId = (list, keys) => Object.fromEntries(list.map((x) => [x.id, pick(x, keys)]));

const campaigns = byId(
  votingCampaignsSeed.filter((c) => (c.publishStatus ?? "published") === "published"),
  ["id", "title", "description", "image", "startDate", "endDate", "organizer"],
);
// Each campaign's contestants, for the card a contestant's own link shows: name and photo only.
for (const p of contestantsSeed) {
  const c = campaigns[p.campaignId];
  if (c) (c.participants ??= []).push(pick(p, ["id", "fullName", "photo"]));
}
// Public fields only: never the surname, phone or email.
const profiles = byId(talentSeed.filter((t) => t.published), ["id", "talentId", "primaryRole", "base", "profileImg"]);
const articles = byId(newsEventsData.filter((a) => a.status === "Published"), ["id", "title", "excerpt", "category", "date", "endDate", "location", "image"]);

// Tickets that are public (not drafts): title, what it is for, image, date, venue and the prices. Closed ones keep
// their page but stay out of the sitemap below.
const tickets = byId(ticketEventsSeed.filter((t) => t.status !== "Draft"), ["id", "title", "description", "image", "startsAt", "venue", "status"]);
for (const t of ticketEventsSeed) if (tickets[t.id]) tickets[t.id].types = t.types.map((x) => pick(x, ["id", "name", "priceUGX"]));

mkdirSync("public/seo", { recursive: true });
// The image engine the participant share-card function loads (netlify/functions/share-card.mjs), served as /share/resvg.wasm.
mkdirSync("public/share", { recursive: true });
copyFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm", "public/share/resvg.wasm");
writeFileSync("public/seo/catalog.json", JSON.stringify({ generatedAt: new Date().toISOString(), campaigns, profiles, articles, tickets }));

// The production address. Netlify sets URL to the site's primary domain.
const SITE = (process.env.SITE_URL || process.env.URL || "https://theartistry360.com").replace(/\/+$/, "");
const urls = Object.keys(STATIC_PAGES);
const loc = (u) => `${SITE}${u}`.replace(/&/g, "&amp;");
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${loc(u)}</loc></url>`).join("\n")}\n</urlset>\n`,
);
// Public pages inside a private area (/organizer/signup) are allowed back in.
const allowed = Object.keys(STATIC_PAGES).filter((path) => PRIVATE_PREFIXES.some((p) => path.startsWith(`${p}/`)));
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\n${PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`).join("\n")}\n${allowed.map((p) => `Allow: ${p}`).join("\n")}\n\nSitemap: ${SITE}/sitemap.xml\n`);

// A route the edge would 404 is a page nobody could reach from a search result. Fail the build, name it.
const routePaths = [...readFileSync("src/routes/SiteRoutes.jsx", "utf8").matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => `/${m[1]}`.replace(/\/\*$/, "").replace(/:[A-Za-z]+/g, "x"));
const missing = routePaths.filter((r) => !isKnownPath(r));
if (missing.length) {
  console.error(`seo: these routes in SiteRoutes.jsx are not known to isKnownPath (src/seo/seo.js), so Google would get a 404 for them: ${missing.join(", ")}`);
  process.exit(1);
}

console.log(`seo: ${Object.keys(campaigns).length} demo campaigns, ${Object.keys(profiles).length} demo profiles, ${Object.keys(articles).length} demo articles, ${Object.keys(tickets).length} demo tickets (local demos only); ${urls.length} fixed sitemap URLs; ${routePaths.length} routes checked`);
