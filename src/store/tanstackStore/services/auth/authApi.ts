/* Auth Service */
import { ApiError, mockApi } from "../api/mock";
import { http, refreshRealm, registerRefresher } from "../api/client";
import { useMockApi } from "../api/config";
import { routes } from "../api/routes";
import { accessToken, clearAccessToken, setAccessToken } from "../api/tokens";
import type { Realm } from "../api/types";
import type { MemberUser, AdminUser, OrganizerUser } from "../types";
import { organizerStore, toUser } from "../organizer/organizerStore";
import { adminSeed } from "@/data/admins";
import { appleSignIn } from "./identityProviders";

/**
 * Three realms: `admin` (the Studio, email and password), `member` (a voter,
 * via Google sign-in from the vote prompt once the backend lands; the public
 * site has no login pages) and `organizer` (a partner running campaigns at
 * /organizer, who signs in with the password set from an admin's invite). Mock mode only: the admin check reads a
 * development fixture and the token is a fake. The backend replaces all of
 * this; see docs/12-backend-integration.md.
 *
 * Live (VITE_API_MOCKS=false), every realm uses the API: the access token is
 * held in memory and the refresh token stays in the realm's httpOnly cookie
 * (a360_rt_staff, a360_rt_organizer, a360_rt_member).
 */

const MEMBER_KEY = "a360:mock:member";
const ORGANIZER_KEY = "a360:mock:organizer";
const USER_KEY: Record<Realm, string> = { admin: "a360:mock:admin", member: MEMBER_KEY, organizer: ORGANIZER_KEY };

function fakeToken(realm: Realm, id: string) {
  return `mock.${realm}.${id}.${Date.now().toString(36)}`;
}

/**
 * A realm signed in against the API: the user its login and refresh answer
 * with, its access token in memory, and the httpOnly refresh cookie that
 * brings it back after a reload.
 */
interface LiveBody {
  accessToken: string;
  expiresIn: number;
}

function liveRealm<U>(realm: Realm, paths: { refresh: string; logout: string }, userOf: (body: LiveBody) => U) {
  // A hint, not a secret: whether this browser has a session worth refreshing,
  // so the public site doesn't ask the API about every realm on every visit.
  const HINT = `a360:${realm}:signed-in`;
  let user: U | null = null;

  const setHint = (on: boolean) => {
    try {
      if (on) window.localStorage.setItem(HINT, "1");
      else window.localStorage.removeItem(HINT);
    } catch {
      // Storage unavailable: the realm asks the API on each load instead.
    }
  };
  const hasHint = () => {
    try {
      return window.localStorage.getItem(HINT) === "1";
    } catch {
      return true;
    }
  };
  const forget = () => {
    user = null;
    setHint(false);
    clearAccessToken(realm);
  };

  /** Keep what a login, refresh or accepted invite answered. */
  const accept = (body: LiveBody) => {
    user = userOf(body);
    setHint(true);
    setAccessToken(realm, body.accessToken);
    return user;
  };

  /** Trade the refresh cookie for a new access token. False when the session has ended. */
  const refresh = async () => {
    try {
      accept(await http.post<LiveBody>(paths.refresh, undefined, { realm, refresh: false }));
      return true;
    } catch (error) {
      // Offline or a server fault keeps the user; a refusal signs them out.
      if (error instanceof ApiError && error.status > 0 && error.status < 500) forget();
      return false;
    }
  };

  registerRefresher(realm, refresh);

  return {
    accept,
    /** The user changed their own details (Studio › Settings): keep the new ones. */
    update: (next: U) => {
      if (user) user = next;
      return next;
    },
    /** On boot there's no access token in memory: the refresh cookie gets one. */
    current: (): Promise<U | null> => {
      if (accessToken(realm) && user) return Promise.resolve(user);
      if (!hasHint()) return Promise.resolve(null);
      return refreshRealm(realm).then((ok) => (ok ? user : null));
    },
    /** Signed out here whatever the network says; the server clears the cookie when it hears. */
    logout: () =>
      http
        .post(paths.logout, undefined, { realm, refresh: false })
        .catch(() => {})
        .finally(forget),
  };
}

const studio = useMockApi ? null : liveRealm("admin", { refresh: routes.studioRefresh, logout: routes.studioLogout }, (b) => (b as LiveBody & { admin: AdminUser }).admin);
const organizer = useMockApi ? null : liveRealm("organizer", { refresh: routes.organizerRefresh, logout: routes.organizerLogout }, (b) => (b as LiveBody & { organizer: OrganizerUser }).organizer);
const voter = useMockApi ? null : liveRealm("member", { refresh: routes.memberRefresh, logout: routes.memberLogout }, (b) => (b as LiveBody & { member: MemberUser }).member);

export function studioLogin({ email, password }: { email: string; password: string }): Promise<AdminUser> {
  if (studio) return http.post<LiveBody>(routes.studioLogin, { email, password }, { realm: "admin", refresh: false }).then(studio.accept);
  return mockApi(() => {
    const admin = adminSeed.find(
      (s) => s.email.toLowerCase() === String(email).trim().toLowerCase() && s.password === password,
    );
    if (!admin) throw new ApiError("Email or password is incorrect.", 401);
    const { password: _password, ...user } = admin;
    setAccessToken("admin", fakeToken("admin", user.id));
    sessionStorage.setItem("a360:mock:admin", JSON.stringify(user));
    return user;
  });
}

/**
 * A voter signs in with Google or Apple from the vote window, to claim the
 * free daily vote. Mock: a demo voter after a short pause. Live: Google's
 * button hands over `idToken` (identityProviders.ts), or Apple's popup opens
 * here; `POST auth/google` or `POST auth/apple` checks the ID token and
 * exchanges it for a member token (docs/12-backend-integration.md). The page
 * never sees a password.
 */
export async function signInVoterWith(provider: "google" | "apple", idToken?: string): Promise<MemberUser> {
  if (voter) {
    const credential = provider === "apple" && !idToken ? await appleSignIn() : { idToken };
    if (!credential.idToken) throw new ApiError("Google sign-in didn't go through. Please try again.", 0);
    const path = provider === "apple" ? routes.memberApple : routes.memberGoogle;
    return http.post<LiveBody>(path, credential, { realm: "member", refresh: false }).then(voter.accept);
  }
  return mockApi(() => {
    const voter: MemberUser = {
      id: `voter_demo_${provider}`,
      email: provider === "apple" ? "demo.voter@icloud.com" : "demo.voter@gmail.com",
      name: "Demo Voter",
      role: "member",
      provider,
    };
    sessionStorage.setItem(MEMBER_KEY, JSON.stringify(voter));
    setAccessToken("member", fakeToken("member", voter.id));
    return voter;
  }, 800);
}

/**
 * An organiser signs in at /organizer/login with the password they set from
 * their invite. Live: `POST auth/organizer/login` (rate limited), a token for
 * the organizer realm only: it never opens the Studio or a voter session.
 */
export function organizerLogin({ email, password }: { email: string; password: string }): Promise<OrganizerUser> {
  if (organizer) return http.post<LiveBody>(routes.organizerLogin, { email, password }, { realm: "organizer", refresh: false }).then(organizer.accept);
  return mockApi(() => {
    const row = organizerStore.list().find((o) => o.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!row || !row.password || row.password !== password) throw new ApiError("Email or password is incorrect.", 401);
    if (row.status === "disabled") throw new ApiError("Your access has been turned off. Contact The Artistry360 team.", 403);
    const user = toUser(row);
    setAccessToken("organizer", fakeToken("organizer", user.id));
    sessionStorage.setItem(ORGANIZER_KEY, JSON.stringify(user));
    return user;
  });
}

const liveInvite = (token: string) => {
  const row = organizerStore.list().find((o) => o.invite?.token === token);
  if (!row || !row.invite || row.invite.usedAt) throw new ApiError("This invite link has already been used or isn't valid. Ask The Artistry360 team for a new one.", 410);
  if (new Date(row.invite.expiresAt).getTime() < Date.now()) throw new ApiError("This invite link has expired. Ask The Artistry360 team for a new one.", 410);
  return row;
};

/** Who an invite is for, so the page can greet them. Live: `GET auth/organizer/invite/:token`. */
export const getInvite = (token: string) =>
  organizer
    ? http.get<{ orgName: string; contactName: string; email: string }>(`${routes.organizerInvite}/${encodeURIComponent(token)}`, { realm: "organizer", refresh: false })
    : mockApi(() => {
        const row = liveInvite(token);
        return { orgName: row.orgName, contactName: row.contactName, email: row.email };
      }, 200);

/**
 * Accepting an invite sets the password and signs in. Single use; expires
 * after 7 days. Live: `POST auth/organizer/invite/:token`.
 */
export function acceptInvite({ token, contactName, password }: { token: string; contactName: string; password: string }): Promise<OrganizerUser> {
  if (organizer) {
    return http
      .post<LiveBody>(`${routes.organizerInvite}/${encodeURIComponent(token)}`, { contactName, password }, { realm: "organizer", refresh: false })
      .then(organizer.accept);
  }
  return mockApi(() => {
    const row = liveInvite(token);
    if (String(password).length < 8) throw new ApiError("Use at least 8 characters for your password.", 422);
    const updated = organizerStore.update(row.id, {
      password,
      contactName: contactName.trim() || row.contactName,
      status: row.status === "disabled" ? "disabled" : "active",
      invite: { ...row.invite!, usedAt: new Date().toISOString() },
    })!;
    if (updated.status === "disabled") throw new ApiError("Your access has been turned off. Contact The Artistry360 team.", 403);
    const user = toUser(updated);
    setAccessToken("organizer", fakeToken("organizer", user.id));
    sessionStorage.setItem(ORGANIZER_KEY, JSON.stringify(user));
    return user;
  }, 500);
}

/* A Studio set-password link (Settings › Team): GET/POST auth/studio/invite/:token */

export interface StaffLink {
  name: string;
  email: string;
  role: AdminUser["role"];
  roleLabel: string;
  /** True for a new member; false for a reset link. */
  fresh: boolean;
}

const linkPath = (token: string) => `${routes.studioInvite}/${encodeURIComponent(token)}`;
const noLinksOnMocks = () => new ApiError("Set-password links need the live API.", 410);

export const getStaffLink = (token: string) =>
  studio ? http.get<StaffLink>(linkPath(token), { realm: "admin", refresh: false }) : mockApi(() => { throw noLinksOnMocks(); }, 200);

/** Sets the password (and name) and signs in. Single use. */
export function acceptStaffLink({ token, name, password }: { token: string; name?: string; password: string }): Promise<AdminUser> {
  if (studio) return http.post<LiveBody>(linkPath(token), { name, password }, { realm: "admin", refresh: false }).then(studio.accept);
  return mockApi(() => { throw noLinksOnMocks(); }, 300);
}

/** After changing your own name or email: the session keeps the new details. */
export function rememberAdmin(user: AdminUser) {
  if (studio) return studio.update(user);
  sessionStorage.setItem("a360:mock:admin", JSON.stringify(user));
  return user;
}

/** The signed-in user for a realm, or null. */
export function currentUser(realm: "admin"): Promise<AdminUser | null>;
export function currentUser(realm: "member"): Promise<MemberUser | null>;
export function currentUser(realm: "organizer"): Promise<OrganizerUser | null>;
export function currentUser(realm: Realm): Promise<AdminUser | MemberUser | OrganizerUser | null> {
  if (realm === "admin" && studio) return studio.current();
  if (realm === "organizer" && organizer) return organizer.current();
  if (realm === "member" && voter) return voter.current();
  return mockApi(() => {
    if (!accessToken(realm)) return null;
    const raw = sessionStorage.getItem(USER_KEY[realm]);
    return raw ? JSON.parse(raw) : null;
  }, 0);
}

export function logout(realm: Realm) {
  if (realm === "admin" && studio) return studio.logout();
  if (realm === "organizer" && organizer) return organizer.logout();
  if (realm === "member" && voter) return voter.logout();
  return mockApi(() => {
    clearAccessToken(realm);
    sessionStorage.removeItem(USER_KEY[realm]);
  }, 0);
}
