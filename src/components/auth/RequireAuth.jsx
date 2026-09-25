/* Route Guard */
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";

/**
 * Guards a route tree for one realm. `staff` sends a signed-out visitor to the
 * Studio door; everything else goes to the member login. The intended address
 * rides along so sign-in can return there.
 */
export default function RequireAuth({ staff = false, children }) {
  const auth = useAuth();
  const location = useLocation();
  const user = staff ? auth.staff : auth.member;

  if (auth.loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-surface-primary">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={staff ? "/studio/login" : "/login"} state={{ from: location }} replace />;
  }

  return children;
}
