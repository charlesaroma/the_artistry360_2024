/* Codes Model */
// Access codes live on each ticket option in the data (`types[i].accessCodes`), which
// is the shape the API uses. The editor shows them as ONE list across all options so
// you can see who has a code at a glance; these helpers go between the two.
// Pure functions: they return new arrays and never touch the form.
import { formatUGX } from "@/utils/formatCurrency";
import { WHATSAPP_DISPLAY } from "@/utils/siteContact";
import { newAccessCode, normalizeAccessCode, ticketUrl, ticketWhenRange } from "@/utils/tickets";

export const newCodeId = () => `ac_${Math.random().toString(36).slice(2, 8)}`;

/** Every code of every option as one list: [{ typeIndex, codeIndex, typeName, id, code, label, maxUses, used }]. */
export function flattenCodes(types = []) {
  return types.flatMap((t, typeIndex) =>
    (t.accessCodes ?? []).map((c, codeIndex) => ({
      typeIndex,
      codeIndex,
      typeName: (t.name ?? "").trim() || `Option ${typeIndex + 1}`,
      id: c.id || `${typeIndex}-${codeIndex}`,
      code: c.code ?? "",
      label: c.label ?? "",
      maxUses: Number(c.maxUses) || 0,
      used: Number(c.used) || 0,
    })),
  );
}

/** Names typed one per line: trimmed, bullets and numbers ("1.", "-", "•") dropped, no blanks, no repeats, at most 200. */
export function parseLines(text = "") {
  const seen = new Set();
  const out = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim();
    const key = line.toLowerCase();
    if (!line || seen.has(key)) continue;
    seen.add(key);
    out.push(line.slice(0, 60));
    if (out.length === 200) break;
  }
  return out;
}

/** New codes, one per name, each different from every code in `taken` (the event's existing codes). */
export function bulkCodes(names, { maxUses = 5, taken = [] } = {}) {
  const used = new Set(taken.map(normalizeAccessCode));
  return names.map((label) => {
    let code = newAccessCode();
    while (used.has(normalizeAccessCode(code))) code = newAccessCode();
    used.add(normalizeAccessCode(code));
    return { id: newCodeId(), code, label, maxUses: Math.max(1, Number(maxUses) || 1), used: 0 };
  });
}

/** Every code on the event, for checking a new one is different. */
export const allCodes = (types = []) => flattenCodes(types).map((c) => c.code);

/** Moves one code from one option to another. Returns the new `types`, or the same one when nothing moves. */
export function moveCode(types, fromIndex, codeIndex, toIndex) {
  if (fromIndex === toIndex || !types[fromIndex]?.accessCodes?.[codeIndex] || !types[toIndex]) return types;
  const code = types[fromIndex].accessCodes[codeIndex];
  return types.map((t, i) => {
    if (i === fromIndex) return { ...t, accessCodes: t.accessCodes.filter((_, k) => k !== codeIndex) };
    if (i === toIndex) return { ...t, accessCodes: [...(t.accessCodes ?? []), code] };
    return t;
  });
}

/** Text to paste into WhatsApp: the option's name, then "Given to: CODE (N tickets)" for each of its codes. */
export function codesToText(types = []) {
  return types
    .filter((t) => (t.accessCodes ?? []).length)
    .map((t, i) => {
      const lines = t.accessCodes.map((c) => `${c.label || "Unnamed"}: ${String(c.code).trim().toUpperCase()} (${Number(c.maxUses) || 0} ticket${Number(c.maxUses) === 1 ? "" : "s"})`);
      return `${(t.name ?? "").trim() || `Option ${i + 1}`}\n${lines.join("\n")}`;
    })
    .join("\n\n");
}

/**
 * Who a sale's access code was given to ("Namirembe High School"), or "" when it has no label or no code. Codes are
 * compared ignoring case, spaces and dashes, as the server does.
 */
export function codeLabelOf(event, accessCode) {
  const wanted = normalizeAccessCode(accessCode);
  if (!wanted) return "";
  for (const t of event?.types ?? []) {
    const hit = (t.accessCodes ?? []).find((c) => normalizeAccessCode(c.code) === wanted);
    if (hit) return hit.label ?? "";
  }
  return "";
}

/**
 * The link to give a school: the ticket page with its option and code already in the address, so one tap opens it
 * unlocked. "" until the ticket and the option are saved (they need an id).
 */
export function inviteLink(event, typeId, code, origin) {
  const c = String(code ?? "").trim().toUpperCase();
  if (!event?.id || !typeId || !c) return "";
  return `${ticketUrl(event.id, origin)}?type=${encodeURIComponent(typeId)}&code=${encodeURIComponent(c)}`;
}

/** The message to paste into WhatsApp for one code: what it buys, the link, the code, how to pay, how to ask. */
export function inviteMessage({ event, type, code, link }) {
  const n = Number(code.maxUses) || 0;
  const when = ticketWhenRange(event.startsAt, event.endsAt);
  return [
    `Hello ${(code.label || "").trim() || "there"},`,
    "",
    `Your code covers ${n} ticket${n === 1 ? "" : "s"} for ${event.title}${event.venue ? ` at ${event.venue}` : ""}.`,
    ...(when ? [when] : []),
    `Option: ${(type.name ?? "").trim()} at ${formatUGX(type.priceUGX)} each.`,
    "",
    "Open this link and your code is already entered:",
    link,
    "",
    `Or type the code yourself: ${String(code.code).trim().toUpperCase()}`,
    "Pay securely with MTN MoMo, Airtel Money or a card.",
    "",
    `Questions? WhatsApp ${WHATSAPP_DISPLAY} (The Artistry360).`,
  ].join("\n");
}

/** Rows for the CSV download (with each code's link once the ticket is saved). */
export const codesCsvRows = (types = [], event = null, origin) =>
  flattenCodes(types).map((c) => [c.label, String(c.code).trim().toUpperCase(), c.typeName, c.maxUses, c.used, inviteLink(event, types[c.typeIndex]?.id, c.code, origin)]);

/** Names of code-only options that have no codes yet: nobody could buy them. */
export const optionsWithoutCodes = (types = []) =>
  types.filter((t) => t.restricted && !(t.accessCodes ?? []).length).map((t, i) => (t.name ?? "").trim() || `Option ${i + 1}`);
