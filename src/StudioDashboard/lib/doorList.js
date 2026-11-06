/* Door List (offline check-in) */
// The guest list for one event, kept on the door phone so scanning works when
// the venue's internet drops, plus the check-ins made offline waiting to sync.
// Holds only code, type and buyer name (never email or phone), per event, and
// is cleared by "Remove from this phone" or once everything has synced.
const key = (eventId) => `a360.door.${eventId}`;

export function loadDoorList(eventId) {
  try {
    const raw = JSON.parse(localStorage.getItem(key(eventId)));
    return raw && Array.isArray(raw.guests) ? raw : null;
  } catch {
    return null;
  }
}

/** { guests: [{ code, typeName, buyerName, status }], queue: [{ code, at }], savedAt } */
export function saveDoorList(eventId, list) {
  try {
    localStorage.setItem(key(eventId), JSON.stringify(list));
  } catch {
    // Storage full or blocked: offline mode just will not be available.
  }
}

export const clearDoorList = (eventId) => localStorage.removeItem(key(eventId));

/** Check a code against the phone's list; marks it used and queues it. Returns the same shape the server does. */
export function checkOffline(eventId, code) {
  const list = loadDoorList(eventId);
  if (!list) return { result: "invalid" };
  const guest = list.guests.find((g) => g.code === code);
  if (!guest) return { result: "invalid" };
  const ticket = { code: guest.code, typeName: guest.typeName, buyerName: guest.buyerName, usedAt: null };
  if (guest.status === "used") return { result: "used", ticket };
  guest.status = "used";
  const at = new Date().toISOString();
  list.queue.push({ code, at });
  saveDoorList(eventId, list);
  return { result: "valid", ticket: { ...ticket, usedAt: at } };
}
