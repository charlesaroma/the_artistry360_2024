/* Report Error */
/* global __APP_BUILD__ -- set by vite.config.js */
// When the error box appears on a visitor's phone, a short report goes to our own server logs
// (netlify/functions/client-error.mjs), so a problem that only shows on some phones (an old Android browser, an
// in-app browser, a weak connection) names itself without anyone having to describe it.
//
// What is sent: what failed (error name and message, the API call and its status), the page path (never the
// query string), the Reference the visitor sees, and how the device looks (browser, language, screen size, the
// connection and memory Chrome on Android reports, and the build). No cookies, no account, no form data, no IP
// is stored by us. A few reports per visit at most, and each failure once.

const ENDPOINT = "/.netlify/functions/client-error";
const MAX_PER_VISIT = 3;
const sent = new Set();

const clip = (value, n) => String(value ?? "").replace(/\p{Cc}+/gu, " ").slice(0, n);

/** The report for one failure. `env` is the device (injected so it can be checked without a browser). */
export function buildReport(error, { reference, kind, env = {} }) {
  const connection = env.connection ?? {};
  return {
    kind: clip(kind, 20),
    name: clip(error?.name, 60),
    message: clip(error?.message, 200),
    stack: clip(error?.stack, 400) || undefined,
    status: Number.isFinite(error?.status) ? error.status : undefined,
    code: clip(error?.code, 40) || undefined,
    api: clip(error?.path, 120) || undefined,
    requestId: clip(error?.requestId, 80) || undefined,
    reference: clip(reference, 80),
    page: clip(env.page, 120),
    online: env.online,
    ua: clip(env.ua, 300),
    lang: clip(env.lang, 20),
    screen: env.width && env.height ? `${env.width}x${env.height}` : undefined,
    net: clip(connection.effectiveType, 10) || undefined,
    saveData: connection.saveData || undefined,
    memoryGB: env.memory || undefined,
    build: clip(env.build, 40) || undefined,
  };
}

/** Sends the report once per failure; never throws and never blocks the page. Live site only. */
export function reportFailure(error, { reference, kind = "failed" } = {}) {
  try {
    if (!import.meta.env.PROD || sent.size >= MAX_PER_VISIT) return;
    const key = `${error?.name}|${error?.message}|${error?.path}`;
    if (sent.has(key)) return;
    sent.add(key);
    const nav = navigator;
    const body = JSON.stringify(
      buildReport(error, {
        reference,
        kind,
        env: {
          page: location.pathname,
          online: nav.onLine,
          ua: nav.userAgent,
          lang: nav.language,
          width: window.innerWidth,
          height: window.innerHeight,
          connection: nav.connection,
          memory: nav.deviceMemory,
          build: typeof __APP_BUILD__ === "string" ? __APP_BUILD__ : "",
        },
      }),
    );
    if (!(nav.sendBeacon && nav.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" })))) {
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    // Reporting is a courtesy: it must never become a second failure.
  }
}
