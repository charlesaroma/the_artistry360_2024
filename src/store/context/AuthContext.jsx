/* Auth Context */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { onTokenChange } from "@/store/tanstackStore/services/api/tokens";
import { currentUser, logout as logoutRealm, studioLogin } from "@/store/tanstackStore/services/auth/authApi";

const AuthContext = createContext(null);

/**
 * One provider, two realms. `staff` is a Studio user and the only one who
 * signs in with a password. `member` is a voter who signs in with Google from
 * the vote prompt (with the backend); the public site has no login pages.
 * Each realm is restored on boot and dropped the moment its token is cleared
 * anywhere (a 401, a logout in another view).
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

  // Staff only: the Studio door.
  const signIn = useCallback(async (credentials) => {
    const user = await studioLogin(credentials);
    setUsers((u) => ({ ...u, staff: user }));
    return user;
  }, []);

  const signOut = useCallback((realm) => logoutRealm(realm), []);

  const value = useMemo(
    () => ({ member: users.member, staff: users.staff, loading, signIn, signOut }),
    [users, loading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
