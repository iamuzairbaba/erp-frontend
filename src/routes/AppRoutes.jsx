import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AppShell } from "../components/layout/AppShell.jsx";
import { PermissionRoute } from "../components/auth/PermissionRoute.jsx";
import { ProtectedRoute } from "../components/auth/ProtectedRoute.jsx";
import { LoginPage } from "../pages/LoginPage.jsx";

const AdminPage = lazy(() => import("../pages/AdminPage.jsx").then((module) => ({ default: module.AdminPage })));
const CRMPage = lazy(() => import("../pages/CRMPage.jsx").then((module) => ({ default: module.CRMPage })));
const DashboardPage = lazy(() =>
  import("../pages/DashboardPage.jsx").then((module) => ({ default: module.DashboardPage })),
);
const HRMPage = lazy(() => import("../pages/HRMPage.jsx").then((module) => ({ default: module.HRMPage })));
const InventoryPage = lazy(() =>
  import("../pages/InventoryPage.jsx").then((module) => ({ default: module.InventoryPage })),
);

function PageLoader() {
  return <div className="empty-state">Loading workspace...</div>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route element={<PermissionRoute action="read" resource="crm" />}>
            <Route
              path="/crm"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CRMPage />
                </Suspense>
              }
            />
          </Route>
          <Route element={<PermissionRoute action="read" resource="inventory" />}>
            <Route
              path="/inventory"
              element={
                <Suspense fallback={<PageLoader />}>
                  <InventoryPage />
                </Suspense>
              }
            />
          </Route>
          <Route element={<PermissionRoute action="read" resource="hrm" />}>
            <Route
              path="/hrm"
              element={
                <Suspense fallback={<PageLoader />}>
                  <HRMPage />
                </Suspense>
              }
            />
          </Route>
          <Route element={<PermissionRoute action="read" resource="admin" />}>
            <Route
              path="/admin"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AdminPage />
                </Suspense>
              }
            />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
