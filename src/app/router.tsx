import { lazy, type ReactNode } from "react";
import { createBrowserRouter } from "react-router";
import { AuthGuard, GuestGuard, PermissionGuard, RouteSuspense } from "@/app/guards/RouteGuards";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants/routes";
import type { Permission } from "@/types";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"));
const CompaniesPage = lazy(() => import("@/features/companies/CompaniesPage"));
const CompanyDetailPage = lazy(() => import("@/features/companies/CompanyDetailPage"));
const PlansPage = lazy(() => import("@/features/plans/PlansPage"));
const FeatureFlagsPage = lazy(() => import("@/features/feature-flags/FeatureFlagsPage"));
const AuditLogsPage = lazy(() => import("@/features/audit-logs/AuditLogsPage"));
const CompanySettingsPage = lazy(() => import("@/features/company-settings/CompanySettingsPage"));
const ForbiddenPage = lazy(() => import("@/app/pages/ForbiddenPage"));
const NotFoundPage = lazy(() => import("@/app/pages/NotFoundPage"));

interface AppRouteEntry {
  path: string;
  element: ReactNode;
  permission?: Permission;
}

const PROTECTED_ROUTES: AppRouteEntry[] = [
  { path: ROUTES.HOME, element: <DashboardPage /> },
  { path: ROUTES.COMPANIES, element: <CompaniesPage />, permission: "companies:read" },
  { path: ROUTES.COMPANY_DETAIL, element: <CompanyDetailPage />, permission: "companies:read" },
  { path: ROUTES.PLANS, element: <PlansPage />, permission: "plans:read" },
  { path: ROUTES.FEATURE_FLAGS, element: <FeatureFlagsPage />, permission: "features:read" },
  { path: ROUTES.AUDIT_LOGS, element: <AuditLogsPage />, permission: "audit:read" },
  { path: ROUTES.COMPANY_SETTINGS, element: <CompanySettingsPage /> },
  { path: ROUTES.FORBIDDEN, element: <ForbiddenPage /> },
  { path: "*", element: <NotFoundPage /> },
];

function withGuard(element: ReactNode, permission?: Permission) {
  const content = <RouteSuspense>{element}</RouteSuspense>;
  return permission ? (
    <PermissionGuard permission={permission}>{content}</PermissionGuard>
  ) : (
    content
  );
}

export const router = createBrowserRouter([
  {
    element: <GuestGuard />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: (
          <RouteSuspense>
            <LoginPage />
          </RouteSuspense>
        ),
      },
    ],
  },
  {
    element: <AuthGuard />,
    children: [
      {
        element: <AppShell />,
        children: PROTECTED_ROUTES.map((route) => ({
          path: route.path,
          element: withGuard(route.element, route.permission),
        })),
      },
    ],
  },
]);
