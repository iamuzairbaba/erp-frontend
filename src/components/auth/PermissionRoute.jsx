import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/auth-store.js";
import { hasPermission } from "../../lib/permissions.js";

export function PermissionRoute({ resource, action }) {
  const permissions = useAuthStore((state) => state.permissions);

  if (!hasPermission(permissions, resource, action)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
