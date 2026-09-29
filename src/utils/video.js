/* Video Link Helpers */
import { isHttpsUrl } from "./links";

const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtube-nocookie.com"]);
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

/**
 * The 11-character video ID from any YouTube link (watch, youtu.be, shorts,
 * embed), or null. Only the ID is ever used to build an embed, so a crafted
 * link can't smuggle anything else into the page.
 */
export function youtubeId(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !YOUTUBE_HOSTS.has(url.hostname)) return null;
  const id =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  return id && YOUTUBE_ID.test(id) ? id : null;
}

/** Privacy-enhanced embed: YouTube sets no cookies until the viewer presses play. */
export const youtubeEmbed = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** An uploaded clip may play only from https (blob: is a Studio preview this session). */
export const isPlayableUpload = (value) => isHttpsUrl(value) || /^blob:/.test(value ?? "");
