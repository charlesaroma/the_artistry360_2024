# 18 — SEO: Titles, Share Cards, Structured Data, Sitemap

Every public page gives search engines and link previews its own title, description, canonical address, preview image and structured data. The browser and a Netlify Edge Function use the same code, so what Google sees after rendering and what a WhatsApp preview shows can't disagree. Modelled on belioras' `docs/13-seo.md`, with an edge function instead of build-time pages: campaigns, profiles and articles are published from the Studio, and an edge function is always current where pre-built pages would wait for the next deploy. The stream site works the same way (its `docs/08-sharing-and-seo.md`).

## How it works

| Piece | Where | What it does |
|---|---|---|
| Page descriptions | `src/seo/seo.js` | Pure, no imports. `STATIC_PAGES` (hand-written title and description per fixed page), `campaignSeo`, `articleSeo`, `profileSeo`, `notFoundSeo`, `PRIVATE_PREFIXES`, and `headTags`, which turns a page's meta into tags |
| In the browser | `src/seo/head.js`, `src/seo/useSeo.js`, `components/seo/RouteSeo.jsx` | `RouteSeo` (in `SiteLayout`) sets fixed and private pages from the path. Campaign, profile and article pages call `useSeo(…)` once their data is in; the 404 says noindex; the Studio (`useStudioPage`) says noindex. Every tag carries `data-seo`, and each page replaces the whole set |
| At the edge | `netlify/edge-functions/seo.js` | Before the page is sent, swaps the default `<title>` and every `data-seo` tag in `index.html` for the page's own. Unknown ids keep the home card. Private pages also get `X-Robots-Tag: noindex` |
| Data for the edge | the public API; `scripts/seo-catalog.mjs` (npm `prebuild`) | The edge reads the live API. The script writes `public/seo/catalog.json` (the demo seed, for `SEO_API_BASE=catalog` local demos only), the fixed-pages `public/sitemap.xml` fallback and `public/robots.txt`, and checks the route list. Generated, not committed |
| Defaults | `index.html`, `public/share/theartistry360-card-v2.jpg` | The home Open Graph image (1200 × 630 JPEG): the academy logo, "Train on camera. Get cast.", pills for Acting classes, Screen talent, Voting and Tickets, and the orange Orbit A panel, for anything without its own. Deliberately different from the Stream card. A new design gets a new file name (`-v3` next), because WhatsApp and Facebook cache the image by its URL; `theartistry360-card.jpg` and `default.png` hold the same design for older links |

## What Google is told (sitemap, 404s, redirects)

Search Console's "Why pages aren't indexed" came from two real bugs, now fixed, plus things that are correct:

- **The sitemap is live, not from the demo seed.** `netlify/edge-functions/sitemap.js` serves `/sitemap.xml` from the public API (campaigns, every page of talent, events, tickets on sale) plus the fixed pages, cached for an hour. It used to be written at build time from the seed and listed pages that never existed ("Discovered, currently not indexed" and soft 404s). If the API cannot be reached it lists only the fixed pages. `public/sitemap.xml` (fixed pages only) is just a fallback file.
- **Unknown addresses answer 404.** `isKnownPath` (`src/seo/seo.js`) says which paths the site has; the edge function answers anything else, and any id the API says does not exist, with status **404** (the app shell, `noindex`, so a visitor still sees the Not-found page). A failed lookup (API down or 5xx) never 404s a page. `scripts/seo-catalog.mjs` fails the build if a route in `SiteRoutes.jsx` is missing from `isKnownPath`.
- **One address per page.** A trailing slash (`/about/`), an id in the wrong letter case (`/events/6AF2…`) and `/news/:id` all 301 to the canonical address; `/admin` 301s to `/studio` (`public/_redirects`).
- **The API is the default.** The edge functions read `https://api.theartistry360.com` unless `SEO_API_BASE` is set (`SEO_API_BASE=catalog` uses the demo seed, for local demos). Nothing has to be configured in Netlify.
- **Expected, not bugs:** "Page with redirect" for `http://` and `www.` (they 301 to `https://theartistry360.com`), and "Excluded by noindex" for the private pages (`/studio`, `/organizer`, `/profile/book`, the Not-found page). Open a row in Search Console to see which URLs it lists.

## Pictures in link previews (participants, campaigns, events)

WhatsApp, Facebook and X ignore a photo that is stored as image data (`data:image/jpeg;base64,…`, how uploaded photos are kept today), so a shared participant link showed text but no picture. `previewImage` (`src/seo/seo.js`) therefore points the preview tags at **`/share/img/…`** (`netlify/edge-functions/share-image.js`): `/share/img/contestant/<campaignId>/<participantId>.jpg`, `/share/img/campaign/<id>.jpg` and `/share/img/event/<id>.jpg` (every News & Events post: news, announcements, blog posts and events, read from `content/events`). The function reads the record from the public API, decodes the stored image and serves it as a normal image with its real type (JPEG, PNG or WebP only, never SVG; ids are checked; cached for a day; `?v=` in the tag changes with the photo). A photo that is already an https link (event pictures now are) is used or redirected to as it is. The picture's size is not declared in the tags for uploaded pictures and tickets (`unsizedImage`: a portrait or square poster is not 1200 x 630, and declaring it makes some apps crop or stretch it); only an Unsplash picture (cropped to 1200 x 630 by its link) and the default card declare it. Some apps still crop a portrait picture to a landscape card. Check one after a deploy: open the `og:image` address from the page source, or `curl -I` it (200, `image/jpeg`). Storing every photo as an https link (as Joshua did for events) would make this route unnecessary for those records.

**Participant card.** A portrait photo gets cropped by most apps, so a contestant link points at a branded wide card instead: `/share/card/contestant/<campaignId>/<participantId>.jpg` (`netlify/functions/share-card.mjs`, drawn by `netlify/shared/participant-card.js` with satori + resvg + jpeg-js; 1200 x 630 JPEG with the photo, "Vote for", the name, the campaign, the closing date and the logo). If the card cannot be drawn it redirects to the plain photo (`/share/img/…`) or, if the participant is not found, to the default card. The resvg engine file is copied to `public/share/resvg.wasm` at prebuild (git-ignored).

**Slow API.** A campaign comes with every participant's photo (over 1 MB), so the API can take 7 to 15 seconds. The edge functions and the card function wait up to 12 to 15 seconds, keep a record for 5 minutes and fall back to the last good copy for an hour, so one slow moment does not leave a shared link with a generic preview. Asking Joshua for a light single-participant endpoint, or https links for participant photos, would remove the problem.

## What each page says

- **Fixed pages:** their own title ("Voting Campaigns · The Artistry360") and a hand-written description of at most 160 characters. Edit them in `STATIC_PAGES`.
- **Home:** `EducationalOrganization` (name, legal name, address on Kagwa Road, phone, email, and the Instagram, YouTube and TikTok accounts) and `WebSite`.
- **Campaign** (`/voting/:id`): "Vote: <title>", its description plus "Voting closes <date>", its poster, `Event` (online) and a `BreadcrumbList`. This is the link contestants share to get votes.
- **Article** (`/events/:id`, also `/news/:id`): its title, excerpt and image. Category *Event* is an `Event`; the rest are `NewsArticle`. Canonical is always `/events/:id`.
- **Talent profile** (`/profile/:id`): "Talent T-001 · <role>", a generic description (role and base), and the profile photo (from the live record). **Never** any name (first or last), the bio (it can mention a name), phone or email: the roster is identity-protected, so the tab, the link preview and the structured data show the talent ID only.
- **Private** (`/studio`, `/profile/book`): disallowed in `robots.txt`, `noindex` in the page, and `X-Robots-Tag` from `_headers` and the edge.
- **404:** `noindex` (the SPA fallback serves it with status 200).
- **Images:** Unsplash images are cropped to 1200 × 630 on request; anything else is used as is.

## Site address

The sitemap uses `SITE_URL`, then Netlify's `URL` (the primary domain), then `https://theartistry360.com`. The browser uses `VITE_SITE_URL`, or the address it's served from. The edge builds links from the address that was shared, so previews work on the Netlify URL before the domain is connected.

## With the backend

- Set `SEO_API_BASE` (e.g. `https://api.theartistry360.com`) in Netlify. The edge function then reads `GET voting/campaigns/:id`, `GET talent/profiles/:id` and `GET content/events/:id` (public fields only) instead of the catalogue, so a Studio edit shows in previews at once.
- Build `sitemap.xml` from the API too (a build hook on publish), or serve it from the API.
- Add `updatedAt` to campaigns, profiles and articles; it becomes the sitemap's `lastmod`.

## After launch

- Verify the domain in Google Search Console and submit `/sitemap.xml`.
- Test a campaign link in Facebook's Sharing Debugger or a WhatsApp chat to yourself (add `?v=2` to skip WhatsApp's cache), and in Google's Rich Results Test.
