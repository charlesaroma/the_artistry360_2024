/* Access Tokens, Per Realm */

/**
 * Three realms, never one slot: a Studio (admin) session, a member session
 * (voters) and an organiser session (partners running campaigns at
 * /organizer) can exist in the same browser at once, and none may stand in
 * for another.
 *
 * Against the API, tokens live in memory only: a reload gets a fresh one
 * from the realm's httpOnly refresh cookie (see `registerRefresher` in
 * client.ts). On mocks they are also kept in sessionStorage, so a reload
 * keeps you signed in during development.
 */

import { useMockApi } from "./config";
import type { Realm } from "./types";

export const REALMS: readonly Realm[] = ["member", "admin", "organizer"];

type TokenListener = (realm: Realm, token: string | null) => void;

const KEY = (realm: Realm) => `a360:token:${realm}`;
const listeners = new Set<TokenListener>();
const memory = new Map<Realm, string>();

export function accessToken(realm: Realm) {
  assertRealm(realm);
  if (memory.has(realm)) return memory.get(realm)!;
  if (!useMockApi) return null;
  try {
    return window.sessionStorage.getItem(KEY(realm));
  } catch {
    return null;
  }
}

export function setAccessToken(realm: Realm, token: string | null) {
  assertRealm(realm);
  if (token) memory.set(realm, token);
  else memory.delete(realm);
  try {
    if (token && useMockApi) window.sessionStorage.setItem(KEY(realm), token);
    else window.sessionStorage.removeItem(KEY(realm));
  } catch {
    // Storage unavailable: the session lasts until the next reload.
  }
  listeners.forEach((fn) => fn(realm, token ?? null));
}

export function clearAccessToken(realm: Realm) {
  setAccessToken(realm, null);
}

/** Lets an auth context drop its user when a token is cleared elsewhere. */
export function onTokenChange(fn: TokenListener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function assertRealm(realm: Realm) {
  if (!REALMS.includes(realm)) throw new Error(`Unknown auth realm: ${realm}`);
  return realm;
}
