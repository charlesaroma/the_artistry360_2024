/* Auto Reload */
// The one automatic reload when a page cannot load (components/layout/QueryErrorBoundary.jsx). Most often the site
// was updated while a tab was open, so the next page's file has a new name: a reload fetches the new version and
// lands on the page the visitor was opening (the address already points to it). It happens at most once per tab
// for the same address within a couple of minutes, so a real outage can never turn it into a reload loop, and it
// needs working storage to remember that it has run (without it, only the Reload this page button is offered).
// Pure with the storage passed in, so it can be checked without a browser.

const KEY = "a360:auto-reload";
const WINDOW_MS = 2 * 60 * 1000;

/** `sessionStorage`, or null when the phone blocks it. */
export function sessionStore() {
  try {
    const s = window.sessionStorage;
    s.setItem("a360:probe", "1");
    s.removeItem("a360:probe");
    return s;
  } catch {
    return null;
  }
}

function lastReload(storage) {
  try {
    return JSON.parse(storage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

/** Was the automatic reload already used for this address a moment ago? (True when storage is blocked: be safe.) */
export function autoReloadUsed(path, { storage = sessionStore(), now = Date.now() } = {}) {
  if (!storage) return true;
  const last = lastReload(storage);
  return Boolean(last && last.path === path && now - last.at < WINDOW_MS);
}

/** Remembers that it was used. Returns false if it cannot be remembered (then do not reload). */
export function markAutoReload(path, { storage = sessionStore(), now = Date.now() } = {}) {
  if (!storage) return false;
  try {
    storage.setItem(KEY, JSON.stringify({ path, at: now }));
    return true;
  } catch {
    return false;
  }
}
