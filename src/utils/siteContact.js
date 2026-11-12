/* Site Contact */
// How visitors reach The Artistry360, for the public site. The WhatsApp number is set here for now (the client's
// request: a tap opens a chat with the business, nobody has to save the number). `wa.me` opens WhatsApp itself on a
// phone and WhatsApp Web on a computer, with the message ready to send.
import { formatDateRange } from "@/utils/format";
import { isHttpsUrl } from "@/utils/links";

/** International format, digits only, as `wa.me` wants it. */
export const WHATSAPP_NUMBER = "256702404098";
export const WHATSAPP_DISPLAY = "+256 702 404098";

/** A chat link with the message already typed. */
export const whatsappLink = (message = "") => `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

/** What a visitor sends when they ask about an event from its page. */
export const eventEnquiry = (event) => `Hello The Artistry360, I would like to ask about "${event.title}"${event.date ? ` (${formatDateRange(event.date, event.endDate)})` : ""}.`;

/**
 * The link for "Join the community": the WhatsApp Group first (the conversation), else the Channel (updates).
 * `community` is the Studio's setting (Streaming > Stream site). null while it is off or has no link.
 */
export function communityLink(community) {
  if (!community?.enabled) return null;
  const url = [community.groupUrl, community.channelUrl].find((u) => u && isHttpsUrl(u));
  return url ? { url, label: "Join the community" } : null;
}

/** The Artistry360's social accounts (the footer and the empty gallery link to them). */
export const SOCIAL_LINKS = {
  tiktok: "https://www.tiktok.com/@theartistry360",
  instagram: "https://www.instagram.com/theartistry360/",
  youtube: "https://www.youtube.com/@theartistry360",
};
