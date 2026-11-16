/* Client Error Report (Netlify Function) */

/**
 * Receives the short report the site sends when its error box appears on a visitor's phone
 * (src/utils/reportError.js) and writes it to the function log, where it can be read in Netlify
 * (Logs > Functions > client-error). Nothing is stored anywhere else. It accepts only small JSON from this
 * same site, keeps only known fields, trims every value, and always answers 204.
 */
const FIELDS = ["kind", "name", "message", "stack", "status", "code", "api", "requestId", "reference", "page", "online", "ua", "lang", "screen", "net", "saveData", "memoryGB", "build"];
const clip = (value) => (typeof value === "string" ? value.replace(/\p{Cc}+/gu, " ").slice(0, 300) : value);

export default async function clientError(request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });

  const text = await request.text();
  if (text.length > 4000) return new Response(null, { status: 413 });
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }

  const clean = {};
  for (const field of FIELDS) {
    const value = body?.[field];
    if (["string", "number", "boolean"].includes(typeof value)) clean[field] = clip(value);
  }
  console.error("[client-error]", JSON.stringify(clean));
  return new Response(null, { status: 204 });
}
