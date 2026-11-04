/* Auth Context */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { onTokenChange } from "@/store/tanstackStore/services/api/tokens";
import { acceptInvite as acceptInviteApi, acceptStaffLink, currentUser, rememberAdmin, logout as logoutRealm, organizerLogin, signInVoterWith, studioLogin } from "@/store/tanstackStore/services/auth/authApi";
import { preloadApple, renderGoogleButton, voterProviders } from "@/store/tanstackStore/services/auth/identityProviders";
import { useMockApi } from "@/store/tanstackStore/services/api/config";
import { realmRoot } from "@/store/tanstackStore/queries/keys";

/**
 * How the vote window signs voters in. Demo mode: our own two buttons and a
 * demo voter. Live: Google's own button (it has to be theirs) and Apple's
 * popup, each only when its id is set in .env.local.
 */
const voterSignIn = useMockApi
  ? { live: false, providers: { google: true, apple: true } }
  : { live: true, providers: voterProviders, renderGoogleButton, preloadApple };

const AuthContext = createContext(null);

/**
 * One provider, three realms, each with its own token and its own slot.
 * `admin` is a Studio user. `member` is a voter who signs in with Google or
 * Apple from the vote window; the public site has no login pages.
 * `organizer` is a partner running campaigns at /organizer, signed in with
 * the password set from an admin's invite. No realm's token opens another.
 * Each realm is restored on boot and dropped the moment its token is cleared
 * anywhere (a 401, a logout in another view).
 */
export function AuthProvider({ children }) {
  const [users, setUsers] = useState({ member: null, admin: null, organizer: null });
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  // A realm that signs out, or whose token is rejected, leaves nothing behind
  // in the cache: no Studio rows linger in memory after an admin logout.
  const forget = useCallback((realm) => queryClient.removeQueries({ queryKey: realmRoot(realm) }), [queryClient]);

  useEffect(() => {
    let alive = true;
    Promise.all([currentUser("member"), currentUser("admin"), currentUser("organizer")])
      .then(([member, admin, organizer]) => alive && setUsers({ member, admin, organizer }))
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

  // Member only: a voter, from the vote window ("google" or "apple"). Live,
  // Google's button has already handed over the ID token; Apple opens its popup.
  const signInVoter = useCallback(async (provider, idToken) => {
    const voter = await signInVoterWith(provider, idToken);
    setUsers((u) => ({ ...u, member: voter }));
    return voter;
  }, []);

  // Organiser only: the /organizer door, and accepting an admin's invite.
  const signInOrganizer = useCallback(async (credentials) => {
    const user = await organizerLogin(credentials);
    setUsers((u) => ({ ...u, organizer: user }));
    return user;
  }, []);
  const acceptInvite = useCallback(async (payload) => {
    const user = await acceptInviteApi(payload);
    setUsers((u) => ({ ...u, organizer: user }));
    return user;
  }, []);

  // Admin only: a set-password link from Settings › Team, and your own new name or email.
  const acceptStudioLink = useCallback(async (payload) => {
    const user = await acceptStaffLink(payload);
    setUsers((u) => ({ ...u, admin: user }));
    return user;
  }, []);
  const updateAdmin = useCallback((user) => {
    setUsers((u) => ({ ...u, admin: rememberAdmin(user) }));
  }, []);

  const signOut = useCallback(async (realm) => {
    await logoutRealm(realm);
    forget(realm);
  }, [forget]);

  const value = useMemo(
    () => ({ member: users.member, admin: users.admin, organizer: users.organizer, loading, signIn, signInVoter, voterSignIn, signInOrganizer, acceptInvite, acceptStudioLink, updateAdmin, signOut }),
    [users, loading, signIn, signInVoter, signInOrganizer, acceptInvite, acceptStudioLink, updateAdmin, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
