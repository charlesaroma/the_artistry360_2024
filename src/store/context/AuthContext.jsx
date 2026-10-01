/* Auth Context */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { onTokenChange } from "@/store/tanstackStore/services/api/tokens";
import { currentUser, logout as logoutRealm, signInVoterWith, studioLogin } from "@/store/tanstackStore/services/auth/authApi";
import { realmRoot } from "@/store/tanstackStore/queries/keys";

const AuthContext = createContext(null);

/**
 * One provider, two realms. `admin` is a Studio user and the only one who
 * signs in with a password. `member` is a voter who signs in with Google from
 * the vote prompt (with the backend); the public site has no login pages.
 * Each realm is restored on boot and dropped the moment its token is cleared
 * anywhere (a 401, a logout in another view).
 */
export function AuthProvider({ children }) {
  const [users, setUsers] = useState({ member: null, admin: null });
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  // A realm that signs out, or whose token is rejected, leaves nothing behind
  // in the cache: no Studio rows linger in memory after an admin logout.
  const forget = useCallback((realm) => queryClient.removeQueries({ queryKey: realmRoot(realm) }), [queryClient]);

  useEffect(() => {
    let alive = true;
    Promise.all([currentUser("member"), currentUser("admin")])
      .then(([member, admin]) => alive && setUsers({ member, admin }))
      .finally(() => alive && setLoading(false));

    const off = onTokenChange((realm, token) => {
      if (token) return;
      setUsers((u) => ({ ...u, [realm]: null }));
      forget(realm);
    });
    return () => {
      alive = false;
      off();
    };
  }, [forget]);

  // Admin only: the Studio door.
  const signIn = useCallback(async (credentials) => {
    const user = await studioLogin(credentials);
    setUsers((u) => ({ ...u, admin: user }));
    return user;
  }, []);

  // Member only: a voter, from the vote window ("google" or "apple").
  const signInVoter = useCallback(async (provider) => {
    const voter = await signInVoterWith(provider);
    setUsers((u) => ({ ...u, member: voter }));
    return voter;
  }, []);

  const signOut = useCallback(async (realm) => {
    await logoutRealm(realm);
    forget(realm);
  }, [forget]);

  const value = useMemo(
    () => ({ member: users.member, admin: users.admin, loading, signIn, signInVoter, signOut }),
    [users, loading, signIn, signInVoter, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
