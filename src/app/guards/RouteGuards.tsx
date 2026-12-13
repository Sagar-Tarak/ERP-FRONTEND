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
        <span>Loading application...</span>
      </div>
    </div>
  );
}

function AccessErrorState({
  message,
  isAuthenticated,
  onRetry,
  onSignOut,
}: {
  message: string;
  isAuthenticated: boolean;
  onRetry: () => void;
  onSignOut: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center"
    >
      <p className="text-sm font-medium text-destructive">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded border px-3 py-1.5 text-xs font-medium"
          onClick={onRetry}
        >
          Retry
        </button>
        {isAuthenticated ? (
          <button
            type="button"
            className="rounded border px-3 py-1.5 text-xs font-medium"
            onClick={onSignOut}
          >
            Sign out
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function AuthGuard() {
  const { isAuthenticated, isLoading, isNavigationLoading, accessError, retryAccess, logout } =
    useAuth();
  const location = useLocation();

  if (isLoading || isNavigationLoading) {
    return <FullscreenLoader />;
  }

  if (accessError) {
    return (
      <AccessErrorState
        message={accessError}
        isAuthenticated={isAuthenticated}
        onRetry={retryAccess}
        onSignOut={logout}
      />
    );
  }

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.LOGIN}?redirect=${redirect}`} replace />;
  }

  return <Outlet />;
}

export function GuestGuard() {
  const { isAuthenticated, isLoading, accessError, retryAccess, logout } = useAuth();

  if (isLoading) {
    return <FullscreenLoader />;
  }

  if (accessError) {
    return (
      <AccessErrorState
        message={accessError}
        isAuthenticated={isAuthenticated}
        onRetry={retryAccess}
        onSignOut={logout}
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <Outlet />;
}

export interface PermissionGuardProps {
  permission?: Permission;
  navigationKey?: string;
  children: ReactNode;
}

export function PermissionGuard({ permission, navigationKey, children }: PermissionGuardProps) {
  const { can, hasNavigationAccess } = useAuth();

  if (
    (navigationKey && !hasNavigationAccess(navigationKey)) ||
    (!navigationKey && !can(permission))
  ) {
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
