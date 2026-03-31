import { Navigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

export function ProtectedRoute({ children, role }) {
  const { auth, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && auth?.role !== role) {
    return <Navigate to={auth?.role === "admin" ? "/admin" : "/student"} replace />;
  }

  return children;
}
