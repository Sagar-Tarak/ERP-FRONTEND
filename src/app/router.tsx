import { lazy, type ReactNode } from "react";
import { createBrowserRouter } from "react-router";
import { AuthGuard, GuestGuard, PermissionGuard, RouteSuspense } from "@/app/guards/RouteGuards";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants/routes";

import { MASTER_KEYS } from "@/features/auth/api/navigation.api";
const MasterPage = lazy(() => import("@/features/masters/MasterPage"));
const PurchaseRequestsPage = lazy(
  () => import("@/features/purchase-requests/PurchaseRequestsPage"),
);
const PurchaseRequestFormPage = lazy(
  () => import("@/features/purchase-requests/PurchaseRequestFormPage"),
);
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
  navigationKey?: string;
}

const PROTECTED_ROUTES: AppRouteEntry[] = [
  ...MASTER_KEYS.map((key) => ({
    path: `/masters/${key}`,
    element: <MasterPage key={key} resource={key} />,
    navigationKey: `masters-${key}`,
  })),
  { path: ROUTES.HOME, element: <DashboardPage />, navigationKey: "dashboard" },
  {
    path: ROUTES.PURCHASE_REQUESTS,
    element: <PurchaseRequestsPage />,
    navigationKey: "purchase-requests",
  },
  {
    path: `${ROUTES.PURCHASE_REQUESTS}/new`,
    element: <PurchaseRequestFormPage />,
    navigationKey: "purchase-requests",
  },
  {
    path: `${ROUTES.PURCHASE_REQUESTS}/:id`,
    element: <PurchaseRequestFormPage />,
    navigationKey: "purchase-requests",
  },
  { path: ROUTES.COMPANIES, element: <CompaniesPage />, navigationKey: "companies" },
  { path: ROUTES.COMPANY_DETAIL, element: <CompanyDetailPage />, navigationKey: "companies" },
  { path: ROUTES.PLANS, element: <PlansPage />, navigationKey: "plans" },
  { path: ROUTES.FEATURE_FLAGS, element: <FeatureFlagsPage />, navigationKey: "feature-flags" },
  { path: ROUTES.AUDIT_LOGS, element: <AuditLogsPage />, navigationKey: "audit-logs" },
  { path: ROUTES.COMPANY_SETTINGS, element: <CompanySettingsPage />, navigationKey: "settings" },
  { path: ROUTES.FORBIDDEN, element: <ForbiddenPage /> },
  { path: "*", element: <NotFoundPage /> },
];

function withGuard(element: ReactNode, navigationKey?: string) {
  const content = <RouteSuspense>{element}</RouteSuspense>;
  return navigationKey ? (
    <PermissionGuard navigationKey={navigationKey}>{content}</PermissionGuard>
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
          element: withGuard(route.element, route.navigationKey),
        })),
      },
    ],
  },
]);
