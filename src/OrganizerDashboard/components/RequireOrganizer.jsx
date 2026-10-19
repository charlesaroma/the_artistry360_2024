/* Organiser Route Guard */
import { Navigate, useLocation } from "react-router-dom";

import PageLoader from "@/components/ui/PageLoader";
import { useAuth } from "@/store/context/AuthContext";

/**
 * Guards the organiser dashboard. Only an organiser session opens it: an
 * admin or voter session never does. A signed-out visitor goes to the
 * organiser door, and the intended address rides along.
 */
export default function RequireOrganizer({ children }) {
  const { organizer, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!organizer) return <Navigate to="/organizer/login" state={{ from: location }} replace />;
  return children;
}
