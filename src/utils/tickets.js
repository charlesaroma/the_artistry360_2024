/* Ticket Helpers */

/** Most tickets in one order when an event sets no limit of its own (the server enforces it too). */
export const MAX_TICKETS_PER_ORDER = 10;
/** The highest limit an event may set for itself. */
export const MAX_TICKETS_CEILING = 20;
/** What one order may hold for this event. */
export const maxPerOrderOf = (event) => event?.maxPerOrder || MAX_TICKETS_PER_ORDER;

/** What kind of event it is: a label on the cards and a hint for search. Free to pick "Other". */
export const TICKET_CATEGORIES = [
  "Film and premiere", "Concert and music", "Theatre and performance", "Workshop and class", "Conference and talk",
  "Festival and fair", "Sports", "Fundraiser", "Exhibition", "Other",
];

/** Shown when an event writes no terms of its own. */
export const DEFAULT_TERMS = "One QR code admits one person, once. Keep your codes private: whoever scans a code first gets in. Tickets are non-refundable unless the event is cancelled or rescheduled.";

/** "Sat 12 Dec 2026, 8:00 pm" in the viewer's time zone; empty when there is no date. */
export function ticketWhen(startsAt) {
  if (!startsAt) return "";
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** The public address of a ticket page, for the Studio's Copy link and the stream site's ticket link. */
export const ticketUrl = (id, origin = window.location.origin) => `${origin}/tickets/${encodeURIComponent(id)}`;

/** Is a ticket type on sale now? "upcoming" before its start, "ended" after its end (an early-bird price). */
export function typeWindow(type, now = Date.now()) {
  if (type.onSaleFrom && now < new Date(type.onSaleFrom).getTime()) return "upcoming";
  if (type.onSaleUntil && now > new Date(type.onSaleUntil).getTime()) return "ended";
  return "open";
}

/** "open" | "upcoming" | "soldout" | "closed": what a public ticket can be right now (for an event page's button). */
export function ticketState(ticket) {
  if (ticket.status === "Closed") return "closed";
  if (ticket.soldOut) return "soldout";
  if (ticket.types.some((t) => t.window === "open" && !t.soldOut)) return "open";
  if (ticket.types.some((t) => t.window === "upcoming")) return "upcoming";
  return "closed";
}

/** What a code is compared as: capitals, no spaces or dashes, so "kq-win 26" and "KQWIN26" match. */
export const normalizeAccessCode = (code) => String(code ?? "").toUpperCase().replace(/[\s-]/g, "");

/** A readable code for the Studio to hand out: 8 characters, no look-alikes (no 0/O or 1/I), shown as ABCD-EFGH. */
export function newAccessCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `${chars.slice(0, 4)}-${chars.slice(4)}`;
}

/** "Free" for 0, else "UGX 30,000" (pass the formatter in so this stays a plain helper). */
export const priceLabel = (ugx, format) => (ugx === 0 ? "Free" : format(ugx));

/** Downloads a calendar file (.ics) for an event; does nothing when it has no date. */
export function downloadCalendar(event) {
  if (!event.startsAt) return;
  const start = new Date(event.startsAt);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const esc = (t) => String(t ?? "").replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Artistry360//Tickets//EN", "BEGIN:VEVENT",
    `UID:${event.id}@theartistry360.com`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 3 * 3600_000))}`,
    `SUMMARY:${esc(event.title)}`, event.venue ? `LOCATION:${esc(event.venue)}` : null, "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean);
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Downloads an all-day calendar file (.ics) for a news event that has days but no clock time
 * (`date`, and `endDate` for several days). Does nothing without a date.
 */
export function downloadEventDays(event) {
  if (!event.date) return;
  const compact = (s) => s.replace(/-/g, "");
  // An all-day event ends the day AFTER its last day.
  const after = new Date(`${event.endDate || event.date}T12:00:00Z`);
  after.setUTCDate(after.getUTCDate() + 1);
  const esc = (t) => String(t ?? "").replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Artistry360//Events//EN", "BEGIN:VEVENT",
    `UID:${event.id}@theartistry360.com`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(event.date)}`, `DTEND;VALUE=DATE:${compact(after.toISOString().slice(0, 10))}`,
    `SUMMARY:${esc(event.title)}`, event.location ? `LOCATION:${esc(event.location)}` : null, "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean);
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A ticket code inside any text (a scanned QR, a pasted message). */
export const TICKET_CODE = /TKT-[A-Z0-9]{8}/;
