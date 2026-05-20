import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute() {
  const { user, loading, isSupabaseConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-appBg">
        <div className="rounded-xl border border-line bg-cardBg px-5 py-4 text-sm font-semibold text-textSecondary shadow-soft">Memuat TaskFlow...</div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
