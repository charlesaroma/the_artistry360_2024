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

/**
 * Three realms: `admin` (the Studio, email and password), `member` (a voter,
 * via Google sign-in from the vote prompt once the backend lands; the public
 * site has no login pages) and `organizer` (a partner running campaigns at
 * /organizer, who signs in with the password set from an admin's invite). Mock mode only: the admin check reads a
 * development fixture and the token is a fake. The backend replaces all of
 * this; see docs/12-backend-integration.md.
 *
 * Live (VITE_API_MOCKS=false), the admin realm uses the API: the access token
 * is held in memory and the refresh token stays in the httpOnly a360_rt_staff
 * cookie. Members and organisers stay on mocks until their routes exist.
 */

const MEMBER_KEY = "a360:mock:member";
const ORGANIZER_KEY = "a360:mock:organizer";
const USER_KEY: Record<Realm, string> = { admin: "a360:mock:admin", member: MEMBER_KEY, organizer: ORGANIZER_KEY };

function fakeToken(realm: Realm, id: string) {
  return `mock.${realm}.${id}.${Date.now().toString(36)}`;
}

/** What the Studio's login and refresh answer. */
interface StudioSession {
  accessToken: string;
  expiresIn: number;
  admin: AdminUser;
}

// A hint, not a secret: whether this browser has a Studio session worth
// refreshing, so the public site doesn't ask the API on every visit.
const STUDIO_HINT = "a360:studio:signed-in";

function setStudioHint(on: boolean) {
  try {
    if (on) window.localStorage.setItem(STUDIO_HINT, "1");
    else window.localStorage.removeItem(STUDIO_HINT);
  } catch {
    // Storage unavailable: the Studio asks the API on each load instead.
  }
}

function hasStudioHint() {
  try {
    return window.localStorage.getItem(STUDIO_HINT) === "1";
  } catch {
    return true;
  }
}

let studioAdmin: AdminUser | null = null;

function acceptStudioSession({ accessToken: token, admin }: StudioSession) {
  studioAdmin = admin;
  setStudioHint(true);
  setAccessToken("admin", token);
  return admin;
}

/** Trade the refresh cookie for a new access token. False when the session has ended. */
async function refreshStudio() {
  try {
    acceptStudioSession(await http.post<StudioSession>(routes.studioRefresh, undefined, { realm: "admin", refresh: false }));
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status > 0 && error.status < 500) {
      studioAdmin = null;
      setStudioHint(false);
      clearAccessToken("admin");
    }
    return false;
  }
}

if (!useMockApi) registerRefresher("admin", refreshStudio);

export function studioLogin({ email, password }: { email: string; password: string }): Promise<AdminUser> {
  if (!useMockApi) {
    return http
      .post<StudioSession>(routes.studioLogin, { email, password }, { realm: "admin", refresh: false })
      .then(acceptStudioSession);
  }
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
 * free daily vote. Mock: a demo voter after a short pause. Live: Google
 * Identity Services or Sign in with Apple JS gives the page an ID token, which
 * `POST auth/google` or `POST auth/apple` checks and exchanges for a member
 * token (docs/12-backend-integration.md). The page never sees a password.
 */
export function signInVoterWith(provider: "google" | "apple"): Promise<MemberUser> {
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
  mockApi(() => {
    const row = liveInvite(token);
    return { orgName: row.orgName, contactName: row.contactName, email: row.email };
  }, 200);

/**
 * Accepting an invite sets the password and signs in. Single use; expires
 * after 7 days. Live: `POST auth/organizer/invite/:token`.
 */
export function acceptInvite({ token, contactName, password }: { token: string; contactName: string; password: string }): Promise<OrganizerUser> {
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

/** The signed-in user for a realm, or null. */
export function currentUser(realm: "admin"): Promise<AdminUser | null>;
export function currentUser(realm: "member"): Promise<MemberUser | null>;
export function currentUser(realm: "organizer"): Promise<OrganizerUser | null>;
export function currentUser(realm: Realm): Promise<AdminUser | MemberUser | OrganizerUser | null> {
  if (realm === "admin" && !useMockApi) {
    // On boot there's no access token in memory: the refresh cookie gets one.
    if (accessToken("admin") && studioAdmin) return Promise.resolve(studioAdmin);
    if (!hasStudioHint()) return Promise.resolve(null);
    return refreshRealm("admin").then((ok) => (ok ? studioAdmin : null));
  }
  return mockApi(() => {
    if (!accessToken(realm)) return null;
    const raw = sessionStorage.getItem(USER_KEY[realm]);
    return raw ? JSON.parse(raw) : null;
  }, 0);
}

export function logout(realm: Realm) {
  if (realm === "admin" && !useMockApi) {
    // Signed out here whatever the network says; the server clears the cookie when it hears.
    return http
      .post(routes.studioLogout, undefined, { realm: "admin", refresh: false })
      .catch(() => {})
      .finally(() => {
        studioAdmin = null;
        setStudioHint(false);
        clearAccessToken("admin");
      });
  }
  return mockApi(() => {
    clearAccessToken(realm);
    sessionStorage.removeItem(USER_KEY[realm]);
  }, 0);
}
