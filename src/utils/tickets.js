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

/**
 * A ticket type with no cap uses the biggest capacity the server accepts today (docs/20 §14), so nothing new is
 * sent. The Studio shows "No limit"; the website shows no counts and the type never sells out.
 */
export const NO_LIMIT = 100_000;
export const isUnlimited = (seats) => Number(seats) >= NO_LIMIT;
/** The public shape has what is left, not the cap: anything this large can only be a no-limit type. */
export const isUnlimitedLeft = (seatsLeft) => Number(seatsLeft) >= NO_LIMIT / 2;

/** "Sat 12 Dec 2026, 8:00 pm" in the viewer's time zone; empty when there is no date. */
export function ticketWhen(startsAt) {
  if (!startsAt) return "";
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/**
 * When it happens, with an end when there is one: "Sun, 6 Dec 2026, 8:00 am – 5:00 pm" on one day, or
 * "Sun, 6 Dec 2026, 8:00 am – Wed, 9 Dec 2026, 2:00 pm" over several. Just the start without an end.
 */
export function ticketWhenRange(startsAt, endsAt) {
  const start = ticketWhen(startsAt);
  if (!start || !endsAt) return start;
  const a = new Date(startsAt);
  const b = new Date(endsAt);
  if (Number.isNaN(b.getTime()) || b <= a) return start;
  const sameDay = a.toDateString() === b.toDateString();
  return `${start} – ${sameDay ? b.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }) : ticketWhen(endsAt)}`;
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

const nameKey = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const localDay = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const MATCH_ORDER = ["open", "upcoming", "soldout", "closed"];

/**
 * The ticket for a News & Events post when the server holds no explicit link: the same title (case, accents and
 * punctuation ignored) on a day inside the post's dates. A draft ticket never matches (visitors cannot see it)
 * unless `drafts` is set, which the Studio uses to say "this ticket is still a draft". If several match, the
 * one on sale wins. Returns the ticket, or null.
 */
export function matchTicketForEvent(event, tickets = [], { drafts = false } = {}) {
  if (!event?.title || !event?.date) return null;
  const title = nameKey(event.title);
  const to = event.endDate && event.endDate >= event.date ? event.endDate : event.date;
  const rank = (t) => (t.types?.some((x) => x.window) ? MATCH_ORDER.indexOf(ticketState(t)) : t.status === "On sale" ? 0 : 2);
  const hits = tickets.filter((t) => {
    if (!drafts && t.status === "Draft") return false;
    const day = localDay(t.startsAt);
    return nameKey(t.title) === title && day >= event.date && day <= to && Boolean(day);
  });
  return hits.sort((a, b) => rank(a) - rank(b))[0] ?? null;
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

/**
 * The "From" price: the cheapest ticket option a visitor can buy right now (on sale, not sold out, not behind
 * an access code). Falls back to the cheapest on sale, then the cheapest there is, so it never goes blank.
 * Works on the public shape (`window`, `soldOut`, `locked`): a members' or winners' price is not advertised to everyone.
 */
export function startingPrice(event) {
  const types = event?.types ?? [];
  if (!types.length) return event?.fromUGX ?? 0;
  const buyable = types.filter((t) => t.window === "open" && !t.soldOut);
  const pool = buyable.filter((t) => !t.locked);
  const use = pool.length ? pool : buyable.length ? buyable : types;
  return Math.min(...use.map((t) => t.priceUGX));
}

/** "Free" for 0, else "UGX 30,000" (pass the formatter in so this stays a plain helper). */
export const priceLabel = (ugx, format) => (ugx === 0 ? "Free" : format(ugx));

/** The event's end: its own `endsAt` when it has one after the start, else three hours on. */
function endOf(event, start) {
  const end = event.endsAt ? new Date(event.endsAt) : null;
  return end && !Number.isNaN(end.getTime()) && end > start ? end : new Date(start.getTime() + 3 * 3600_000);
}

/** Downloads a calendar file (.ics) for an event; does nothing when it has no date. */
export function downloadCalendar(event) {
  if (!event.startsAt) return;
  const start = new Date(event.startsAt);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const esc = (t) => String(t ?? "").replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Artistry360//Tickets//EN", "BEGIN:VEVENT",
    `UID:${event.id}@theartistry360.com`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(endOf(event, start))}`,
    `SUMMARY:${esc(event.title)}`, event.venue ? `LOCATION:${esc(event.venue)}` : null, "END:VEVENT", "END:VCALENDAR",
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
