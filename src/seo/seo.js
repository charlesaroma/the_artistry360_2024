/* SEO */
// What every public page tells search engines and link previews: title,
// description, canonical, image and structured data. Pure, with no imports,
// so the browser (components/seo) and the edge function
// (netlify/edge-functions/seo.js) describe pages the same way.
// See docs/18-seo.md.

export const SITE = "The Artistry360";
export const DEFAULT_IMAGE = "/share/theartistry360-card-v2.jpg";
/** Where the edge functions read public data when SEO_API_BASE is not set. SEO_API_BASE overrides it ("catalog" uses the demo catalogue). */
export const DEFAULT_API = "https://api.theartistry360.com";
const DESCRIPTION =
  "An acting academy and talent agency in Kampala, Uganda. Train on camera from beginner to advanced, book screen talent, vote in our campaigns and get tickets to our events.";

/** Never indexed: robots.txt disallows them and the page says noindex too. */
export const PRIVATE_PREFIXES = ["/studio", "/organizer", "/profile/book"];
/** Private areas' names, for the tab title. A fixed public page inside one (/organizer/signup) stays public. */
const PRIVATE_NAMES = { "/studio": "Studio", "/organizer": "Organiser dashboard", "/profile/book": "Request a booking" };

const ORG = {
  "@type": "EducationalOrganization",
  name: SITE,
  legalName: "Thee Artistry360 (U) SMC Ltd",
  url: "/",
  logo: "/android-chrome-512x512.png",
  description: DESCRIPTION,
  email: "theartistry360@gmail.com",
  telephone: "+256 702 404 098",
  address: { "@type": "PostalAddress", streetAddress: "Kagwa Road", addressLocality: "Kampala", addressCountry: "UG" },
  sameAs: ["https://www.instagram.com/theartistry360/", "https://www.youtube.com/@theartistry360", "https://www.tiktok.com/@theartistry360"],
};

/** Fixed pages. Titles get " · The Artistry360" added, except the home page's. */
export const STATIC_PAGES = {
  "/": { title: "The Artistry360 · Acting Academy & Screen Talent in Kampala", description: DESCRIPTION, home: true },
  "/about": { title: "About Us", description: "The story, vision and team behind The Artistry360, a Kampala academy shaping Africa's next generation of screen talent." },
  "/classes": { title: "Acting Classes: Beginner to Advanced", description: "On-camera acting classes in Kampala for beginner, intermediate and advanced actors, plus live classes with our coaches. See the timetable." },
  "/profile": { title: "Book Screen Talent", description: "Browse The Artistry360's roster of actors, models, presenters and crew in Uganda, shortlist the talent you need and request a booking." },
  "/gallery": { title: "Gallery", description: "Photos from The Artistry360's sets, classes, showcases and alumni: behind the scenes, on camera and on the red carpet." },
  "/tickets": { title: "Tickets: Premieres and Events", description: "Buy tickets for The Artistry360 premieres, showcases and events in Kampala. Pay with MTN MoMo, Airtel Money or card and get your tickets by email." },
  "/voting": { title: "Voting Campaigns", description: "Vote for your favourite contestants in talent, film and pageant campaigns. One free vote a day; boost with MTN MoMo, Airtel Money or card." },
  "/voting/ongoing": { title: "Live Voting Campaigns", description: "Campaigns open for votes right now. Pick a contestant, cast your free daily vote or buy votes with mobile money." },
  "/voting/finished": { title: "Past Campaigns and Winners", description: "Final results and winners of past voting campaigns on The Artistry360." },
  "/voting/how-to-vote": { title: "How to Vote", description: "How voting works: your free daily vote, buying votes with MTN MoMo, Airtel Money or card, and VIP voter packages." },
  "/organizer/signup": { title: "Run a Voting Campaign", description: "Pageants, awards, festivals and school contests: request a voting campaign and our team sets it up with you, payments included." },
  "/contact": { title: "Contact Us", description: "Find us on Kagwa Road, Kampala, call +256 702 404 098, or send a message about classes, talent bookings or voting campaigns." },
  "/voting-terms": { title: "Voting Terms", description: "The rules for voting campaigns on The Artistry360: free votes, paid votes, VIP packages, refunds and fair play." },
  "/user-agreement": { title: "User Agreement", description: "The terms for using The Artistry360's website, talent bookings and voting campaigns." },
  "/privacy": { title: "Privacy Policy", description: "What The Artistry360 collects when you vote, book talent or contact us, why, and the choices you have." },
};

/** One line for a description: whitespace collapsed, cut at a word, at most 160 characters. */
export const oneLine = (text = "", max = 160) => {
  const t = String(text).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length).replace(/[,.;:]$/, "")}…`;
};

const fullTitle = (title, home) => (home ? title : `${title} · ${SITE}`);
const day = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: path })),
});

/** Pages that take one id: /events/:id, /news/:id, /profile/:id, /tickets/:id, /voting/:id. */
const DETAIL_SECTIONS = ["events", "news", "profile", "tickets", "voting"];

/**
 * Is this address a page the site has? Anything else is a real 404: the edge answers it with status 404 instead of
 * the app shell's 200, so Google never files nonsense URLs as soft 404s. Keep it in step with
 * src/routes/SiteRoutes.jsx (scripts/seo-catalog.mjs fails the build when a route is missing here).
 */
export function isKnownPath(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (STATIC_PAGES[path]) return true;
  if (PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`))) return true;
  if (path === "/admin" || path.startsWith("/admin/")) return true; // the old Studio address redirects
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 2 && DETAIL_SECTIONS.includes(parts[0])) return true;
  if (parts[0] === "payment" && parts[1] === "return") return parts.length === 3 || (parts.length === 4 && parts[2] === "tickets");
  return false;
}

/**
 * The picture a link preview shows. Link-preview crawlers (WhatsApp, Facebook, X) ignore a photo that is kept as
 * image data (`data:image/…;base64,…`, how uploads are stored today), so such a photo is offered at its own address,
 * /share/img/… (netlify/edge-functions/share-image.js), which serves it as a normal image. A photo that is already
 * a link is used as it is. `?v=` changes when the photo does, so a changed photo is fetched again. Its size is not
 * declared (a portrait photo is not 1200 x 630).
 */
const DATA_IMAGE = /^data:image\/(?:jpeg|png|webp);base64,/i;
const versionOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 7) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return `${(h >>> 0).toString(36)}${s.length.toString(36)}`;
};
/**
 * Is the picture's shape unknown? Only a picture the site crops to 1200 x 630 itself (an Unsplash link) or the
 * default card has that exact size; an uploaded poster or photo can be portrait or square, and declaring
 * 1200 x 630 for it makes some apps crop or stretch it badly. For these the size is left out of the tags.
 */
export function unsizedImage(src) {
  if (!src) return false;
  try {
    return new URL(src, "https://x.example").hostname !== "images.unsplash.com";
  } catch {
    return true;
  }
}

export function previewImage(src, kind, ...ids) {
  if (typeof src === "string" && DATA_IMAGE.test(src) && ids.every((id) => /^[\w-]{1,64}$/.test(String(id)))) {
    return { src: `/share/img/${kind}/${ids.join("/")}.jpg?v=${versionOf(src)}`, unsized: true };
  }
  return { src, unsized: unsizedImage(src) };
}

/** A fixed page, a private one, or nothing (the caller then uses notFoundSeo or its own builder). */
export function pageSeo(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const page = STATIC_PAGES[path];
  const area = PRIVATE_PREFIXES.find((p) => path === p || path.startsWith(`${p}/`));
  if (area && !page) return { title: fullTitle(PRIVATE_NAMES[area]), description: DESCRIPTION, path, noindex: true };
  if (!page) return null;
  return {
    title: fullTitle(page.title, page.home),
    description: page.description,
    path,
    jsonLd: page.home ? [ORG, { "@type": "WebSite", name: SITE, url: "/" }] : [crumbs([["Home", "/"], [page.title, path]])],
  };
}

export const notFoundSeo = (path) => ({ title: fullTitle("Page not found"), description: DESCRIPTION, path, noindex: true });

/** /voting/:id. Shared to get votes, so the card leads with the call to vote. */
export function campaignSeo(c) {
  const path = `/voting/${c.id}`;
  const img = previewImage(c.image, "campaign", c.id);
  return {
    title: fullTitle(`Vote: ${c.title}`),
    description: oneLine(`${c.description} Voting closes ${day(c.endDate)}.`),
    path,
    image: img.src,
    imageUnsized: img.unsized,
    jsonLd: [
      {
        "@type": "Event",
        name: c.title,
        description: c.description,
        image: img.src,
        startDate: c.startDate,
        endDate: c.endDate,
        eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        location: { "@type": "VirtualLocation", url: path },
        organizer: { "@type": "Organization", name: c.organizer || SITE },
      },
      crumbs([["Home", "/"], ["Voting", "/voting"], [c.title, path]]),
    ],
  };
}

/**
 * A contestant's own link (/voting/:id?contestant=…): their name and photo
 * on the card, so a shared vote request shows who it's for. The canonical
 * stays the campaign's, so search engines see one page.
 */
export function contestantSeo(c, p) {
  const base = campaignSeo(c);
  return {
    ...base,
    title: fullTitle(`Vote for ${p.fullName} · ${c.title}`),
    description: oneLine(`${p.fullName} is in ${c.title}. Cast your free vote today. Voting closes ${day(c.endDate)}.`),
    // A wide card with their photo, name, campaign and the logo (netlify/functions/share-card.mjs); the campaign's
    // picture when they have no photo. The card is exactly 1200 x 630, so its size is declared.
    ...(p.photo && /^[\w-]{1,64}$/.test(String(c.id)) && /^[\w-]{1,64}$/.test(String(p.id))
      ? { image: `/share/card/contestant/${c.id}/${p.id}.jpg?v=${versionOf(String(p.photo))}`, imageUnsized: false }
      : {}),
  };
}

/** /tickets/:id: an event with tickets on sale. The image and "what it is for" lead the preview. */
export function ticketSeo(t) {
  const path = `/tickets/${t.id}`;
  const prices = (t.types ?? []).map((x) => x.priceUGX).filter((n) => Number.isFinite(n));
  const low = prices.length ? Math.min(...prices) : undefined;
  const high = prices.length ? Math.max(...prices) : undefined;
  const open = t.status !== "Closed" && !t.soldOut;
  const data = {
    "@type": "Event",
    name: t.title,
    description: oneLine(t.description),
    image: t.image,
    ...(t.startsAt ? { startDate: t.startsAt } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: { "@type": "Place", name: t.venue || SITE, address: t.venue || "Kampala, Uganda" },
    organizer: { "@type": "Organization", name: SITE },
    ...(low !== undefined
      ? { offers: { "@type": "AggregateOffer", priceCurrency: "UGX", lowPrice: low, highPrice: high, availability: open ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: `https://theartistry360.com${path}` } }
      : {}),
  };
  return {
    title: fullTitle(`Tickets: ${t.title}`),
    description: oneLine(t.description),
    path,
    image: t.image,
    imageUnsized: unsizedImage(t.image),
    type: "website",
    jsonLd: [data, crumbs([["Home", "/"], ["Tickets", "/tickets"], [t.title, path]])],
  };
}

/** /events/:id and /news/:id (one page). An event is an Event; the rest are news. */
export function articleSeo(a) {
  const path = `/events/${a.id}`;
  const img = previewImage(a.image, "event", a.id);
  const excerpt = a.excerpt ?? a.description ?? ""; // the Studio's excerpt is the public page's description
  const isEvent = a.category === "Event";
  const data = isEvent
    ? {
        "@type": "Event",
        name: a.title,
        description: excerpt,
        image: img.src,
        startDate: a.date,
        endDate: a.endDate || a.date,
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: { "@type": "Place", name: a.location || SITE, address: a.location || "Kampala, Uganda" },
        organizer: { "@type": "Organization", name: SITE },
      }
    : { "@type": "NewsArticle", headline: a.title, description: excerpt, image: img.src, datePublished: a.date, publisher: { "@type": "Organization", name: SITE } };
  return {
    title: fullTitle(a.title),
    description: oneLine(excerpt),
    path,
    image: img.src,
    imageUnsized: img.unsized,
    type: "article",
    jsonLd: [data, crumbs([["Home", "/"], ["News & Events", "/#news-section"], [a.title, path]])],
  };
}

/**
 * /profile/:id. Identity is protected: only the talent ID, role and base.
 * Never the name (first or last) or the bio, which can mention one.
 */
export function profileSeo(p) {
  const path = `/profile/${p.id}`;
  const name = `Talent ${p.talentId} · ${p.primaryRole}`;
  return {
    title: fullTitle(name),
    description: oneLine(`${p.primaryRole} on The Artistry360's talent roster${p.base ? `, based in ${p.base}` : ""}. Identity protected: request a booking to be introduced.`),
    path,
    image: p.profileImg,
    type: "profile",
    jsonLd: [crumbs([["Home", "/"], ["Talent", "/profile"], [name, path]])],
  };
}

/** Link previews want 1200×630; Unsplash crops to that on request. */
export function cardImage(src, origin) {
  if (!src) return `${origin}${DEFAULT_IMAGE}`;
  try {
    const u = new URL(src, origin);
    if (u.hostname === "images.unsplash.com") for (const [k, v] of Object.entries({ w: "1200", h: "630", fit: "crop", auto: "format", q: "80" })) u.searchParams.set(k, v);
    return u.toString();
  } catch {
    return `${origin}${DEFAULT_IMAGE}`;
  }
}

/**
 * The tags for a page, as plain data: [{ tag: "meta", attrs }, …, { tag:
 * "script", json }]. The browser turns them into elements, the edge into HTML.
 */
export function headTags(meta, origin) {
  const url = `${origin}${meta.path === "/" ? "/" : meta.path}`;
  const image = cardImage(meta.image, origin);
  const abs = (v) => (typeof v === "string" && v.startsWith("/") ? `${origin}${v}` : v);
  const absolute = (node) =>
    Array.isArray(node) ? node.map(absolute) : node && typeof node === "object" ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, absolute(v)])) : abs(node);
  const m = (attrs) => ({ tag: "meta", attrs });
  return [
    m({ name: "description", content: meta.description }),
    ...(meta.noindex ? [m({ name: "robots", content: "noindex, nofollow" })] : [{ tag: "link", attrs: { rel: "canonical", href: url } }]),
    m({ property: "og:site_name", content: SITE }),
    m({ property: "og:type", content: meta.type || "website" }),
    m({ property: "og:title", content: meta.title }),
    m({ property: "og:description", content: meta.description }),
    m({ property: "og:url", content: url }),
    m({ property: "og:image", content: image }),
    ...(meta.imageUnsized ? [] : [m({ property: "og:image:width", content: "1200" }), m({ property: "og:image:height", content: "630" })]),
    m({ property: "og:image:alt", content: meta.title }),
    m({ name: "twitter:card", content: "summary_large_image" }),
    m({ name: "twitter:title", content: meta.title }),
    m({ name: "twitter:description", content: meta.description }),
    m({ name: "twitter:image", content: image }),
    ...(meta.jsonLd ?? []).map((node) => ({ tag: "script", json: { "@context": "https://schema.org", ...absolute(node) } })),
  ];
}
