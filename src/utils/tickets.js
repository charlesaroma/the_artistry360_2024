/* Ticket Helpers */

/** Most tickets in one order (the server enforces it too). */
export const MAX_TICKETS_PER_ORDER = 10;

/** "Sat 12 Dec 2026, 8:00 pm" in the viewer's time zone; empty when there is no date. */
export function ticketWhen(startsAt) {
  if (!startsAt) return "";
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** The public address of a ticket page, for the Studio's Copy link and the stream site's ticket link. */
export const ticketUrl = (id, origin = window.location.origin) => `${origin}/tickets/${encodeURIComponent(id)}`;
