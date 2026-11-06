/* Streaming Constants */
// Shared vocabulary for the Studio's Streaming module and, later, the
// stream.theartistry360.com client. Labels and chip styles only; no data.

// Video types (Film, Series, Documentary…) are data now, managed in the
// Studio: see services/streaming/typesApi.js.

/** MOU 3D: subscription, pay-per-view, and a free ad-supported tier. */
export const ACCESS_TIERS = [
  { value: "ppv", label: "Pay-per-view", hint: "Pay per film, 24 hours to watch. Price follows the premiere." },
  { value: "subscription", label: "Subscribers", hint: "Included in the subscription." },
  { value: "free", label: "Free (ad-supported)", hint: "Anyone signed in; Google IMA video ads play." },
];

/** What a rental lasts, counted from payment. One number for every screen. */
export const RENTAL_HOURS = 24;

/** The client's price stages for a new pay-per-view title; editable in the Studio and per title. */
export const PPV_DEFAULTS = { earlyUGX: 100000, premiereUGX: 50000, standardUGX: 1000, premiereDays: 14 };

export const PPV_STAGES = {
  early: { label: "Early access", chip: "bg-brand/10 text-brand border-brand/20" },
  premiere: { label: "Premiere", chip: "bg-info-muted text-info border-info/20" },
  standard: { label: "Standard", chip: "bg-white/5 text-text-secondary border-white/10" },
};

const DAY = 86_400_000;

/**
 * The pay-per-view price at `now`: early access before the premiere, premiere
 * pricing for `premiereDays` after it, then standard. A title with no
 * schedule keeps its flat `priceUGX`. Display only: the server charges its
 * own price. Same rule as the stream site's utils/access.js.
 */
export function ppvStage(access, now = new Date()) {
  const s = access?.ppv;
  if (!s?.premiereAt) return { stage: "standard", priceUGX: access?.priceUGX ?? 0, nextChangeAt: null };
  const start = new Date(s.premiereAt).getTime();
  const end = start + s.premiereDays * DAY;
  const t = now.getTime();
  if (t < start) return { stage: "early", priceUGX: s.earlyUGX, nextChangeAt: new Date(start).toISOString() };
  if (t < end) return { stage: "premiere", priceUGX: s.premiereUGX, nextChangeAt: new Date(end).toISOString() };
  return { stage: "standard", priceUGX: s.standardUGX, nextChangeAt: null };
}

export const AGE_RATINGS = ["G", "PG", "13+", "16+", "18+"];
/** What each rating tells a parent (shown beside the picker and on the stream site). */
export const AGE_RATING_MEANING = {
  G: "General: suitable for all ages.",
  PG: "Parental guidance: some scenes may not suit young children.",
  "13+": "Suitable for ages 13 and over.",
  "16+": "Suitable for ages 16 and over.",
  "18+": "Adults only.",
};
/** Content warnings a title can carry; same list as the stream site's utils/ageRatings.js. */
export const ADVISORIES = ["Violence", "Language", "Sexual content", "Drug use", "Alcohol", "Smoking", "Frightening scenes", "Discrimination", "Self-harm"];


export const PUBLISH_STATUS = {
  draft: { label: "Draft", chip: "bg-white/5 text-text-secondary border-white/10" },
  scheduled: { label: "Scheduled", chip: "bg-info-muted text-info border-info/20" },
  published: { label: "Published", chip: "bg-success-muted text-success border-success/20" },
  archived: { label: "Archived", chip: "bg-warning-muted text-warning border-warning/20" },
};

/** The video pipeline: bytes up, encoded into HLS renditions, then playable. */
export const VIDEO_STATUS = {
  none: { label: "No video", chip: "bg-white/5 text-text-muted border-white/10" },
  uploading: { label: "Uploading", chip: "bg-brand/10 text-brand border-brand/20" },
  processing: { label: "Processing", chip: "bg-info-muted text-info border-info/20" },
  ready: { label: "Ready", chip: "bg-success-muted text-success border-success/20" },
  failed: { label: "Failed", chip: "bg-danger-muted text-danger border-danger/20" },
};

export const CREW_ROLES = ["Director", "Writer", "Producer", "Cinematographer", "Editor", "Sound", "Instructor"];

/** Upload limits, checked in the browser before a byte is sent. */
export const VIDEO_ACCEPT = ["video/mp4", "video/quicktime", "video/webm", "video/x-matroska"];
export const VIDEO_EXTENSIONS = ".mp4,.mov,.webm,.mkv";
export const MAX_VIDEO_BYTES = 20 * 1024 ** 3; // 20 GB

export const labelOf = (list, value) => list.find((i) => i.value === value)?.label ?? value;

/**
 * On stream.theartistry360.com and the app right now: the video is ready, and
 * it is published or scheduled with its time passed. Nothing flips the status
 * at release time, so this is computed. Same rule as the stream site's
 * catalogApi `visible()` and the API's `GET streaming/titles`.
 */
/** The browser's time zone, which a datetime-local field is entered in ("Africa/Kampala"). */
export const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export const isLive = (title, now = new Date()) =>
  title?.video?.status === "ready" &&
  (title.publishStatus === "published" ||
    (title.publishStatus === "scheduled" && Boolean(title.releaseAt) && new Date(title.releaseAt) <= now));
