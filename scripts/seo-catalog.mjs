/* SEO Catalogue */
// Runs before every build (npm "prebuild"). Writes, from the seed data:
// - public/seo/catalog.json: the public fields a link preview needs for each
//   published campaign, talent profile and article. The edge function reads
//   it until the API serves the same (SEO_API_BASE; docs/18-seo.md).
// - public/sitemap.xml and public/robots.txt.
import { mkdirSync, writeFileSync } from "node:fs";

import { votingCampaignsSeed } from "../src/data/votingCampaigns.js";
import { contestantsSeed } from "../src/data/votingParticipants.js";
import { talentSeed } from "../src/data/talent.js";
import { newsEventsData } from "../src/data/studioNews.js";
import { PRIVATE_PREFIXES, STATIC_PAGES } from "../src/seo/seo.js";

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
const profiles = byId(talentSeed.filter((t) => t.published), ["id", "talentId", "firstName", "primaryRole", "base", "shortBio", "profileImg"]);
const articles = byId(newsEventsData.filter((a) => a.status === "Published"), ["id", "title", "excerpt", "category", "date", "endDate", "location", "image"]);

mkdirSync("public/seo", { recursive: true });
writeFileSync("public/seo/catalog.json", JSON.stringify({ generatedAt: new Date().toISOString(), campaigns, profiles, articles }));

// The production address. Netlify sets URL to the site's primary domain.
const SITE = (process.env.SITE_URL || process.env.URL || "https://theartistry360.com").replace(/\/+$/, "");
const urls = [
  ...Object.keys(STATIC_PAGES),
  ...Object.keys(campaigns).map((id) => `/voting/${id}`),
  ...Object.keys(profiles).map((id) => `/profile/${id}`),
  ...Object.keys(articles).map((id) => `/events/${id}`),
];
const loc = (u) => `${SITE}${u}`.replace(/&/g, "&amp;");
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${loc(u)}</loc></url>`).join("\n")}\n</urlset>\n`,
);
// Public pages inside a private area (/organizer/signup) are allowed back in.
const allowed = Object.keys(STATIC_PAGES).filter((path) => PRIVATE_PREFIXES.some((p) => path.startsWith(`${p}/`)));
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\n${PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`).join("\n")}\n${allowed.map((p) => `Allow: ${p}`).join("\n")}\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`seo: ${Object.keys(campaigns).length} campaigns, ${Object.keys(profiles).length} profiles, ${Object.keys(articles).length} articles; ${urls.length} sitemap URLs`);
