// src/components/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import { useUserProfile } from "@/context/UserContext";
import SessionExpiredModal from "@/components/SessionExpiredModal";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading, sessionExpired } = useUserProfile();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (sessionExpired) {
    return (
      <>
        <Navigate to="/auth" replace />
        <SessionExpiredModal />
      </>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;