/* Auth Service */
import { ApiError, mockApi } from "@/store/tanstackStore/services/api/mock";
import { accessToken, clearAccessToken, setAccessToken } from "@/store/tanstackStore/services/api/tokens";
import type { Realm } from "@/store/tanstackStore/services/api/types";
import type { MemberUser, StaffUser } from "../types";
import { staffSeed } from "@/data/staff";

/**
 * Two realms: `staff` (the Studio, email and password) and `member` (a voter,
 * via Google sign-in from the vote prompt once the backend lands; the public
 * site has no login pages). Mock mode only: the staff check reads a
 * development fixture and the token is a fake. The backend replaces all of
 * this; see docs/12-backend-integration.md.
 */

const MEMBER_KEY = "a360:mock:member";

function fakeToken(realm: Realm, id: string) {
  return `mock.${realm}.${id}.${Date.now().toString(36)}`;
}

export function studioLogin({ email, password }: { email: string; password: string }): Promise<StaffUser> {
  return mockApi(() => {
    const staff = staffSeed.find(
      (s) => s.email.toLowerCase() === String(email).trim().toLowerCase() && s.password === password,
    );
    if (!staff) throw new ApiError("Email or password is incorrect.", 401);
    const { password: _password, ...user } = staff;
    setAccessToken("staff", fakeToken("staff", user.id));
    sessionStorage.setItem("a360:mock:staff", JSON.stringify(user));
    return user;
  });
}

/** The signed-in user for a realm, or null. */
export function currentUser(realm: "staff"): Promise<StaffUser | null>;
export function currentUser(realm: "member"): Promise<MemberUser | null>;
export function currentUser(realm: Realm): Promise<StaffUser | MemberUser | null> {
  return mockApi(() => {
    if (!accessToken(realm)) return null;
    const raw = sessionStorage.getItem(realm === "staff" ? "a360:mock:staff" : MEMBER_KEY);
    return raw ? JSON.parse(raw) : null;
  }, 0);
}

export function logout(realm: Realm) {
  return mockApi(() => {
    clearAccessToken(realm);
    sessionStorage.removeItem(realm === "staff" ? "a360:mock:staff" : MEMBER_KEY);
  }, 0);
}
