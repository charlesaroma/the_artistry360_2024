/* Auth Context */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { onTokenChange } from "@/api/tokens";
import {
  currentUser,
  logout as logoutRealm,
  memberLogin,
  memberSignup,
  studioLogin,
} from "@/services/auth/authApi";

const AuthContext = createContext(null);

/**
 * One provider, two realms. `member` is a voter, student or organiser on the
 * site; `staff` is a Studio user. Each is restored on boot and dropped the
 * moment its token is cleared anywhere (a 401, a logout in another view).
 */
export function AuthProvider({ children }) {
  const [users, setUsers] = useState({ member: null, staff: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([currentUser("member"), currentUser("staff")])
      .then(([member, staff]) => alive && setUsers({ member, staff }))
      .finally(() => alive && setLoading(false));

    const off = onTokenChange((realm, token) => {
      if (!token) setUsers((u) => ({ ...u, [realm]: null }));
    });
    return () => {
      alive = false;
      off();
    };
  }, []);

  const signIn = useCallback(async (realm, credentials) => {
    const user = await (realm === "staff" ? studioLogin(credentials) : memberLogin(credentials));
    setUsers((u) => ({ ...u, [realm]: user }));
    return user;
  }, []);

  const signUp = useCallback(async (details) => {
    const user = await memberSignup(details);
    setUsers((u) => ({ ...u, member: user }));
    return user;
  }, []);

  const signOut = useCallback((realm) => logoutRealm(realm), []);

  const value = useMemo(
    () => ({ member: users.member, staff: users.staff, loading, signIn, signUp, signOut }),
    [users, loading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
