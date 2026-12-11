import { Suspense, type ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { Layers, Loader2 } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import type { Permission } from "@/types";

function FullscreenLoader() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-background">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Layers className="h-5 w-5 animate-pulse" />
      </div>
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

export function AuthGuard() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullscreenLoader />;
  }

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.LOGIN}?redirect=${redirect}`} replace />;
  }

  return <Outlet />;
}

export function GuestGuard() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <FullscreenLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <Outlet />;
}

export interface PermissionGuardProps {
  permission?: Permission;
  children: ReactNode;
}

export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const { can } = useAuth();

  if (!can(permission)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return <>{children}</>;
}

export function RouteSuspense({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Loading...</span>
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
