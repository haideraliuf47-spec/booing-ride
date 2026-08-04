import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext";
import type { Role } from "../types";

export default function ProtectedRoute({ allow }: { allow?: Role[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allow && !allow.includes(user.role)) {
    let redirectTo = "/login";
    if (user.role === "CUSTOMER") redirectTo = "/customer/home";
    else if (user.role === "DRIVER") redirectTo = "/driver/home";

    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}