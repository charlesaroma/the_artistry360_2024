/* Talent Shortlist */
import { useSyncExternalStore } from "react";

/**
 * The talents a guest has picked to ask about, before they send one booking
 * request. Browser-only state (no account needed), kept in localStorage so it
 * survives moving between profiles. Holds public talent IDs only ("T-001"),
 * checked on the way in, and at most MAX of them.
 */
const KEY = "a360:shortlist";
const MAX = 12;
const VALID = /^T-\d{3,}$/;
const EMPTY = [];
const listeners = new Set();

function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => VALID.test(id)).slice(0, MAX) : EMPTY;
  } catch {
    return EMPTY;
  }
}

let ids = typeof window === "undefined" ? EMPTY : read();

function write(next) {
  ids = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage off: the shortlist lasts for this page view.
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const shortlist = {
  has: (id) => ids.includes(id),
  add: (id) => VALID.test(id) && !ids.includes(id) && ids.length < MAX && write([...ids, id]),
  remove: (id) => write(ids.filter((x) => x !== id)),
  toggle: (id) => (ids.includes(id) ? shortlist.remove(id) : shortlist.add(id)),
  clear: () => write(EMPTY),
  max: MAX,
};

/** The shortlisted talent IDs; re-renders when they change. */
export function useShortlist() {
  return useSyncExternalStore(subscribe, () => ids, () => EMPTY);
}
