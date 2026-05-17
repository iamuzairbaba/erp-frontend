import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Boxes, BriefcaseBusiness, LogOut, Moon, ShieldCheck, Sun, Users } from "lucide-react";
import { Button } from "../ui/Button.jsx";
import { hasPermission } from "../../lib/permissions.js";
import { useAuthStore } from "../../store/auth-store.js";

const navItems = [
  { to: "/", label: "Dashboard", icon: BarChart3, resource: null },
  { to: "/crm", label: "CRM", icon: BriefcaseBusiness, resource: "crm" },
  { to: "/inventory", label: "Inventory", icon: Boxes, resource: "inventory" },
  { to: "/hrm", label: "HRM", icon: Users, resource: "hrm" },
  { to: "/admin", label: "IAM", icon: ShieldCheck, resource: "admin" },
];

export function AppShell() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const tenantConfig = useAuthStore((state) => state.tenantConfig);
  const colorMode = useAuthStore((state) => state.colorMode);
  const toggleColorMode = useAuthStore((state) => state.toggleColorMode);
  const clearSession = useAuthStore((state) => state.clearSession);
  const visibleNavItems = navItems.filter(
    (item) => !item.resource || hasPermission(permissions, item.resource, "read"),
  );

  function signOut() {
    clearSession();
    navigate("/login");
  }

  return (
    <div className="app-shell" data-theme={colorMode}>
      <aside className="sidebar">
        <div className="brand-block">
          <span className="brand-mark">CE</span>
          <div>
            <p className="eyebrow">Enterprise ERP</p>
            <h1>CodexERP</h1>
          </div>
        </div>

        <nav className="nav-list">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <strong>{user?.name || "Guest User"}</strong>
            <span>{user?.email}</span>
          </div>
          <div className="theme-preview">
            <span className="theme-chip" style={{ background: "var(--primary)" }} />
            <span className="theme-chip" style={{ background: "var(--secondary)" }} />
            <span className="muted">Radius {tenantConfig?.theme?.borderRadius || "12px"}</span>
          </div>
          <div className="sidebar-actions">
            <Button variant="secondary" onClick={toggleColorMode}>
              {colorMode === "light" ? <Moon size={16} /> : <Sun size={16} />}
              Theme
            </Button>
            <Button variant="ghost" onClick={signOut}>
              <LogOut size={16} />
              Sign out
            </Button>
          </div>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
