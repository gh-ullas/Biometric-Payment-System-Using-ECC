import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRole }) {
  const { session } = useAuth();
  const location = useLocation();

  if (!session.role) {
    return <Navigate to={`/${allowedRole}/login`} replace state={{ from: location }} />;
  }

  if (session.role !== allowedRole) {
    return <Navigate to={`/${session.role}/dashboard`} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
