/* Route Guard */
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/store/context/AuthContext";
import StudioSplash from "./StudioSplash";

/**
 * Guards the Studio. A signed-out visitor goes to the admin door, and the
 * intended address rides along so sign-in can return there.
 */
export default function RequireAuth({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <StudioSplash />;

  if (!admin) return <Navigate to="/studio/login" state={{ from: location }} replace />;

  return children;
}
