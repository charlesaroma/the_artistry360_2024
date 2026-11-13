/* Error Copy */
// What the error box says, and how to tell the developer which request failed. Pure, so it can be checked.

/** A page's code that would not load, usually because the site was updated while the tab sat open. */
// Each browser words "that page's file is gone" differently: Chrome and Edge ("Failed to fetch dynamically imported
// module"), Firefox ("error loading dynamically imported module"), Safari on iPhone ("Importing a module script
// failed" or "'text/html' is not a valid JavaScript MIME type", because the missing file is answered with the page
// shell), and older Android browsers ("Unexpected token '<'").
const STALE_CODE = /dynamically imported module|importing a module script failed|error loading dynamically|ChunkLoadError|not a valid JavaScript MIME type|Failed to load module script|Unexpected token '<'/i;
export const isStaleCode = (error) => STALE_CODE.test(`${error?.name ?? ""} ${error?.message ?? ""}`);

/**
 * A reference to quote: the id the server gave the failed request (a developer can find that exact request in the
 * logs), else the time to the second (UTC), which narrows the logs down.
 */
export function referenceOf(error, now = new Date()) {
  const id = String(error?.requestId ?? "").trim();
  return id || `t-${now.toISOString().slice(0, 19).replace(/[-:T]/g, "")}`;
}

/** One short technical line for a screenshot or a report: "HTTP 503 · content/events" or "TypeError: x is undefined". */
export function detailOf(error) {
  if (typeof error?.status === "number") {
    return `HTTP ${error.status}${error.code ? ` ${error.code}` : ""}${error.path ? ` · ${error.path}` : ""}`.slice(0, 120);
  }
  const name = error?.name && error.name !== "Error" ? `${error.name}: ` : "";
  return `${name}${String(error?.message ?? error ?? "").replace(/\s+/g, " ")}`.slice(0, 140);
}

/**
 * The title, the sentence under it, and the reference. Calm wording, no blame and nothing about servers: most
 * of the time this screen means the site was updated while the page was open.
 * `reloaded`: the one automatic reload was already used for this address, so the visitor is asked to do it.
 */
export function describeFailure(error, { online = true, reloaded = false, now = new Date() } = {}) {
  const reference = referenceOf(error, now);
  const detail = detailOf(error);
  if (!online) {
    return { kind: "offline", title: "You're offline", body: "Check your connection. The page will reload when you're back online.", reference, detail };
  }
  if (isStaleCode(error)) {
    return {
      kind: "stale",
      title: "This page has been updated",
      body: reloaded ? "Please reload this page to see the latest version." : "We've just released an improvement to the site. Reloading to bring you the latest version.",
      reference,
      detail,
    };
  }
  return {
    kind: "failed",
    title: "Let's reload this page",
    body: reloaded ? "It didn't finish loading. Please reload this page to continue. Your information is safe." : "It didn't finish loading. A quick reload usually fixes it. Your information is safe.",
    reference,
    detail,
  };
}
