import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { FullPageLoader } from "../loader/full-page-loader";

interface ProtectionProps {
  children: ReactNode;
}

/**
 * Protect routes that should only be accessible to non-authenticated users
 * (e.g., login, register pages)
 * Redirects to dashboard if already logged in
 */
export function NonLoggedInPage({ children }: ProtectionProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <FullPageLoader text="Authenticating..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

/**
 * Protect routes that require authentication
 * Redirects to login if not authenticated
 */
export function LoggedInPageProtection({ children }: ProtectionProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoader text="Authenticating..." />;
  }

  if (!user) {
    // Redirect to login with return URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

/**
 * Protect routes based on user role
 * @param allowedRoles - Array of role names that can access the route
 */
export function RoleBasedRouteProtection({
  children,
  allowedRoles,
}: ProtectionProps & { allowedRoles?: string[] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoader text="Authenticating..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If allowedRoles is specified, check if user has required role
  if (allowedRoles && !allowedRoles.includes(user.role_name)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
