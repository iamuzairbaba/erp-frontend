import { useEffect } from "react";
import { AppRoutes } from "./routes/AppRoutes.jsx";
import { useAuthStore } from "./store/auth-store.js";
import { applyTenantTheme } from "./theme/apply-theme.js";

export default function App() {
  const tenantConfig = useAuthStore((state) => state.tenantConfig);

  useEffect(() => {
    applyTenantTheme(tenantConfig?.theme);
  }, [tenantConfig]);

  return <AppRoutes />;
}
