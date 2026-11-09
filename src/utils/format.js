/* Formatting Helpers */

export function formatBytes(bytes = 0) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

/** 5432 -> "1:30:32", 95 -> "1:35". */
export function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "—";
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export function formatDateTime(iso) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

/** "1 Mar 2026", or a range: "6–9 Sep 2025", "20 Oct – 2 Nov 2025". Days are YYYY-MM-DD. */
export function formatDateRange(start, end) {
  const d = (s) => new Date(`${s}T12:00:00+03:00`);
  const opts = { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Kampala" };
  if (!start) return "";
  if (!end || end === start) return d(start).toLocaleDateString("en-GB", opts);
  const a = d(start);
  const b = d(end);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.toLocaleDateString("en-GB", opts)}`;
  }
  return `${a.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Kampala" })} – ${b.toLocaleDateString("en-GB", opts)}`;
}

/**
 * Where an event is in time, by Kampala days (dates are YYYY-MM-DD): `{ state, label }` with state
 * "upcoming" ("Today", "Tomorrow", "In 12 days"), "now" ("Happening now") or "past" ("Ended").
 * Empty when there is no date.
 */
export function eventTiming(start, end, now = new Date()) {
  if (!start) return null;
  const day = (s) => Date.parse(`${s}T00:00:00+03:00`);
  const today = day(now.toLocaleDateString("en-CA", { timeZone: "Africa/Kampala" }));
  const first = day(start);
  const last = day(end || start);
  if (Number.isNaN(first) || Number.isNaN(last)) return null;
  if (today > last) return { state: "past", label: "Ended" };
  if (today >= first) return { state: "now", label: first === last ? "Today" : "Happening now" };
  const days = Math.round((first - today) / 86_400_000);
  return { state: "upcoming", label: days === 1 ? "Tomorrow" : `In ${days} days` };
}

/** A short relative time: "Just now", "12 min ago", "3 h ago", "Yesterday", "4 days ago". */
export function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}
