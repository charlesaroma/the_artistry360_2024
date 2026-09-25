/* Auth Service */
import { ApiError, mockApi } from "@/api/mock";
import { accessToken, clearAccessToken, setAccessToken } from "@/api/tokens";
import { staffSeed } from "@/data/staff";

/**
 * Two realms: `member` (voters, students, organisers) and `staff` (the
 * Studio). Mock mode only: the staff check reads a development fixture and
 * the token is a fake. The backend replaces all of this; see
 * docs/11-backend-integration.md.
 */

const MEMBER_KEY = "a360:mock:member";

function fakeToken(realm, id) {
  return `mock.${realm}.${id}.${Date.now().toString(36)}`;
}

export function studioLogin({ email, password }) {
  return mockApi(() => {
    const staff = staffSeed.find(
      (s) => s.email.toLowerCase() === String(email).trim().toLowerCase() && s.password === password,
    );
    if (!staff) throw new ApiError("Email or password is incorrect.", 401);
    const user = { ...staff };
    delete user.password;
    setAccessToken("staff", fakeToken("staff", user.id));
    sessionStorage.setItem("a360:mock:staff", JSON.stringify(user));
    return user;
  });
}

export function memberLogin({ email, password }) {
  return mockApi(() => {
    if (!email?.trim() || !password) throw new ApiError("Enter your email and password.", 422);
    const user = { id: `m_${email.trim().toLowerCase()}`, email: email.trim().toLowerCase(), role: "member" };
    setAccessToken("member", fakeToken("member", user.id));
    sessionStorage.setItem(MEMBER_KEY, JSON.stringify(user));
    return user;
  });
}

export function memberSignup({ name, email, password }) {
  return mockApi(() => {
    if (!name?.trim() || !email?.trim() || !password) {
      throw new ApiError("Please complete every field.", 422);
    }
    const user = { id: `m_${email.trim().toLowerCase()}`, name: name.trim(), email: email.trim().toLowerCase(), role: "member" };
    setAccessToken("member", fakeToken("member", user.id));
    sessionStorage.setItem(MEMBER_KEY, JSON.stringify(user));
    return user;
  });
}

export function requestPasswordReset(email) {
  // Always the same answer, so the form cannot be used to probe for accounts.
  return mockApi(() => ({ sent: Boolean(email) }));
}

/** The signed-in user for a realm, or null. */
export function currentUser(realm) {
  return mockApi(() => {
    if (!accessToken(realm)) return null;
    const raw = sessionStorage.getItem(realm === "staff" ? "a360:mock:staff" : MEMBER_KEY);
    return raw ? JSON.parse(raw) : null;
  }, 0);
}

export function logout(realm) {
  return mockApi(() => {
    clearAccessToken(realm);
    sessionStorage.removeItem(realm === "staff" ? "a360:mock:staff" : MEMBER_KEY);
  }, 0);
}
