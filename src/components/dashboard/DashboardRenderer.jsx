import { Suspense, lazy } from "react";
import { useAuthStore } from "../../store/auth-store.js";
import { hasPermission, parsePermission } from "../../lib/permissions.js";

const widgetRegistry = {
  revenueChart: lazy(() => import("./widgets/RevenueChart.jsx")),
  tasks: lazy(() => import("./widgets/TasksWidget.jsx")),
  crmWidget: lazy(() => import("./widgets/CRMWidget.jsx")),
  statCard: lazy(() => import("./widgets/StatCard.jsx")),
};

export function DashboardRenderer() {
  const dashboard = useAuthStore((state) => state.tenantConfig?.dashboard || []);
  const permissions = useAuthStore((state) => state.permissions);

  return (
    <section className="dashboard-grid">
      {dashboard.map((widget, index) => {
        const Component = widgetRegistry[widget.type];

        if (!Component) {
          return null;
        }

        const { resource, action } = parsePermission(widget.permission);

        if (resource && action && !hasPermission(permissions, resource, action)) {
          return null;
        }

        return (
          <Suspense fallback={<div className="card">Loading widget...</div>} key={`${widget.type}-${index}`}>
            <Component {...widget.props} />
          </Suspense>
        );
      })}
    </section>
  );
}
