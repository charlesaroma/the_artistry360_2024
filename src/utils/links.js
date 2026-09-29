/* Link Validation */
import { z } from "zod";

/**
 * Links typed into the Studio end up on the public sites, so they are checked
 * strictly here and again where they are shown. `z.string().url()` alone is
 * not enough: it accepts any scheme, `javascript:` and `data:` included.
 */

/** A full https:// link (never http:, javascript:, data: or a bare word). */
export function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** A page on the same site, e.g. "/films". "//other.site" is not. */
export const isSitePath = (value) => /^\/(?![/\\])/.test(value);

/** Optional field: empty, or an https:// link. */
export const optionalHttpsUrl = (message) =>
  z.union([z.literal(""), z.string().trim().refine(isHttpsUrl, message)]);

/** Optional field: empty, an https:// link, or a page on the site. */
export const optionalLink = (message) =>
  z.union([z.literal(""), z.string().trim().refine((v) => isHttpsUrl(v) || isSitePath(v), message)]);
