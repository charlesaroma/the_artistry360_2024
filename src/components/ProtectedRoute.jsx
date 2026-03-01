import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wrapper for routes that require authentication.
 * Redirects to /login if user is not authenticated.
 *
 * Usage in App.jsx:
 *   <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
 *     ...
 *   </Route>
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    // Render a minimal loading state while checking auth
    return (
      <div className="flex items-center justify-center h-screen bg-surface-primary">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login, preserving the intended destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Optional role-based access control
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
