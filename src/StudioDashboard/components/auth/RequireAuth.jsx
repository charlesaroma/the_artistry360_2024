/* Route Guard */
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/store/context/AuthContext";

/**
 * Guards the Studio. A signed-out visitor goes to the admin door, and the
 * intended address rides along so sign-in can return there.
 */
export default function RequireAuth({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-surface-primary">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (!admin) return <Navigate to="/studio/login" state={{ from: location }} replace />;

  return children;
}
