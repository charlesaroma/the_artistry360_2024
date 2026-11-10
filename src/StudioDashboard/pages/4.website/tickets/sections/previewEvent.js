/* Preview Event */
// The editor's live preview shows the ticket page as buyers will see it, while the
// form is still half filled in. This turns the form's values (local date strings,
// empty fields, text numbers) into the public shape the real pages read, and never
// throws: a bad date or a blank price just shows as empty.
import { isUnlimited, NO_LIMIT, startingPrice, typeWindow } from "@/utils/tickets";

/** A form's local date-time text as an ISO string, or null when it is empty or not a date. */
export const safeIso = (local) => {
  if (!local) return null;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

export function previewEvent(values, { codesOn = false } = {}) {
  const v = values ?? {};
  const types = (v.types ?? []).map((t, i) => {
    const onSaleFrom = safeIso(t.onSaleFrom);
    const onSaleUntil = safeIso(t.onSaleUntil);
    const seats = Number(t.seats) || 0;
    const sold = Number(t.sold) || 0;
    const unlimited = isUnlimited(seats);
    return {
      id: t.id || `option-${i}`,
      name: (t.name ?? "").trim() || `Option ${i + 1}`,
      priceUGX: Math.max(0, Number(t.priceUGX) || 0),
      perk: t.perk || "",
      seatsLeft: unlimited ? NO_LIMIT : Math.max(0, seats - sold),
      soldOut: !unlimited && seats > 0 && sold >= seats,
      window: typeWindow({ onSaleFrom, onSaleUntil }),
      onSaleFrom,
      onSaleUntil,
      locked: codesOn && Boolean(t.restricted),
      // The options list's small lines.
      seats,
      unlimited,
    };
  });
  const event = {
    id: v.id || "preview",
    title: (v.title ?? "").trim() || "Your event title",
    description: v.description || "",
    image: v.image || "",
    startsAt: safeIso(v.startsAt),
    endsAt: safeIso(v.endsAt),
    venue: v.venue || "",
    organizer: v.organizer || "",
    category: v.category || "",
    terms: v.terms || "",
    maxPerOrder: Number(v.maxPerOrder) || 10,
    status: v.status === "Closed" ? "Closed" : "On sale",
    types,
    questions: v.questions ?? [],
    soldOut: types.length > 0 && types.every((t) => t.soldOut),
  };
  return { ...event, fromUGX: startingPrice(event) };
}
