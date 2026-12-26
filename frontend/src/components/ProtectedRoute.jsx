import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--cp-bg)]">
        <div className="flex items-center gap-2.5 text-sm text-[var(--cp-text-muted)]">
          <span className="h-4 w-4 rounded-full border-2 border-[#16866A] border-t-transparent animate-spin" />
          Loading CareerPilot AI...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
