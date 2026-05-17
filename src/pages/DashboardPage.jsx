import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiClient } from "../lib/api.js";
import { hasPermission } from "../lib/permissions.js";
import { useAuthStore } from "../store/auth-store.js";

function KpiCard({ label, value, detail }) {
  return (
    <article className="kpi-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p className="muted">{detail}</p>
    </article>
  );
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const can = (resource) => hasPermission(permissions, resource, "read");
  const crmQuery = useQuery({
    queryKey: ["dashboard-crm"],
    queryFn: async () => (await apiClient.get("/crm/leads")).data.items,
    enabled: can("crm"),
  });
  const inventoryQuery = useQuery({
    queryKey: ["dashboard-inventory"],
    queryFn: async () => (await apiClient.get("/inventory/items")).data.items,
    enabled: can("inventory"),
  });
  const hrmQuery = useQuery({
    queryKey: ["dashboard-hrm"],
    queryFn: async () => (await apiClient.get("/hrm/employees")).data.items,
    enabled: can("hrm"),
  });

  const leads = crmQuery.data || [];
  const products = inventoryQuery.data || [];
  const employees = hrmQuery.data || [];
  const pipelineValue = leads.reduce((total, lead) => total + Number(lead.value || 0), 0);
  const lowStock = products.filter(
    (product) => Number(product.stockQuantity || 0) <= Number(product.reorderLevel || 0),
  ).length;
  const activeEmployees = employees.filter((employee) => employee.status === "Active").length;
  const stageData = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"].map((stage) => ({
    stage,
    deals: leads.filter((lead) => lead.stage === stage).length,
  }));
  const stockData = products.map((product) => ({
    name: product.sku,
    stock: product.stockQuantity,
    reorder: product.reorderLevel,
  }));

  return (
    <div className="page">
      <section className="module-hero">
        <div>
          <p className="eyebrow">Command center</p>
          <h2>Welcome back, {user?.firstName || user?.name}</h2>
          <p className="muted">Role-aware KPIs, operational alerts, and module activity at a glance.</p>
        </div>
      </section>

      <section className="kpi-grid">
        {can("crm") ? (
          <KpiCard label="CRM Pipeline" value={`$${pipelineValue.toLocaleString()}`} detail={`${leads.length} active leads`} />
        ) : null}
        {can("inventory") ? (
          <KpiCard label="Inventory Alerts" value={lowStock} detail={`${products.length} products tracked`} />
        ) : null}
        {can("hrm") ? (
          <KpiCard label="Active Employees" value={activeEmployees} detail={`${employees.length} employee records`} />
        ) : null}
        <KpiCard label="Permission Groups" value={permissions.length} detail="Applied from IAM roles" />
      </section>

      <section className="dashboard-grid">
        {can("crm") ? (
          <article className="panel chart-panel">
            <h3>Sales Pipeline</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area dataKey="deals" stroke="var(--primary)" fill="var(--primary-soft)" />
              </AreaChart>
            </ResponsiveContainer>
          </article>
        ) : null}

        {can("inventory") ? (
          <article className="panel chart-panel">
            <h3>Stock vs Reorder</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stockData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="stock" fill="var(--primary)" />
                <Bar dataKey="reorder" fill="var(--secondary)" />
              </BarChart>
            </ResponsiveContainer>
          </article>
        ) : null}
      </section>
    </div>
  );
}
