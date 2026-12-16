
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-content-center justify-items-center gap-4 bg-[#f2f6fa] text-sm font-medium text-slate-500">
        <span className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement…" />
        Chargement de votre espace…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
