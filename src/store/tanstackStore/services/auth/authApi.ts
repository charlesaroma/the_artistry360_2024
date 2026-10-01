/* Auth Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { accessToken, clearAccessToken, setAccessToken } from "@/store/tanstackStore/services/api/tokens";
import type { Realm } from "@/store/tanstackStore/services/api/types";
import type { MemberUser, AdminUser } from "../types";
import { adminSeed } from "@/data/admins";

/**
 * Two realms: `admin` (the Studio, email and password) and `member` (a voter,
 * via Google sign-in from the vote prompt once the backend lands; the public
 * site has no login pages). Mock mode only: the admin check reads a
 * development fixture and the token is a fake. The backend replaces all of
 * this; see docs/12-backend-integration.md.
 */

const MEMBER_KEY = "a360:mock:member";

function fakeToken(realm: Realm, id: string) {
  return `mock.${realm}.${id}.${Date.now().toString(36)}`;
}

export function studioLogin({ email, password }: { email: string; password: string }): Promise<AdminUser> {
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

/** The signed-in user for a realm, or null. */
export function currentUser(realm: "admin"): Promise<AdminUser | null>;
export function currentUser(realm: "member"): Promise<MemberUser | null>;
export function currentUser(realm: Realm): Promise<AdminUser | MemberUser | null> {
  return mockApi(() => {
    if (!accessToken(realm)) return null;
    const raw = sessionStorage.getItem(realm === "admin" ? "a360:mock:admin" : MEMBER_KEY);
    return raw ? JSON.parse(raw) : null;
  }, 0);
}

export function logout(realm: Realm) {
  return mockApi(() => {
    clearAccessToken(realm);
    sessionStorage.removeItem(realm === "admin" ? "a360:mock:admin" : MEMBER_KEY);
  }, 0);
}
