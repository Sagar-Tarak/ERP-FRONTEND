import { useCallback, useEffect, useMemo, type PropsWithChildren } from "react";
import { queryClient } from "@/config/query-client";
import { AUTH_QUERY_KEYS, signOut, useSessionQuery } from "@/features/auth/api/auth.api";
import { findNavigationItem } from "@/config/navigation";
import { AuthContext, type AuthContextValue } from "@/features/auth/context/auth-context";
import { mapSessionUser } from "@/features/auth/utils/map-session-user";
import { setUnauthorizedHandler } from "@/services/api";
import type { AuthUser, FieldAccess, Permission } from "@/types";

export function AuthProvider({ children }: PropsWithChildren) {
  const { data: sessionData, isPending, error, refetch } = useSessionQuery();

  const user = useMemo<AuthUser | null>(
    () => (sessionData?.user ? mapSessionUser(sessionData.user) : null),
    [sessionData],
  );

  const setUser = useCallback((nextUser: AuthUser | null) => {
    if (!nextUser) {
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, null);
      return;
    }
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, {
      user: nextUser,
      session: {
        id: "client-session",
        userId: nextUser.id,
        expiresAt: "",
      },
    });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
      queryClient.setQueryData(AUTH_QUERY_KEYS.session, null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const logout = useCallback(() => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
    queryClient.setQueryData(AUTH_QUERY_KEYS.session, null);
    void signOut().catch(() => undefined);
  }, []);

  const can = useCallback(
    (permission?: Permission) => {
      if (!permission) return true;
      if (!user) return false;
      if (user.permissions.includes("*")) return true;
      return user.permissions.includes(permission);
    },
    [user],
  );

  const canAny = useCallback((permissions: Permission[]) => permissions.some((p) => can(p)), [can]);

  const canAll = useCallback(
    (permissions: Permission[]) => permissions.every((p) => can(p)),
    [can],
  );

  const getFieldAccess = useCallback(
    (fieldKey: string): FieldAccess => {
      if (!user) return "hidden";
      if (user.permissions.includes("*")) return "edit";
      return user.fieldPermissions?.[fieldKey] ?? "edit";
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading: isPending,
      setUser,
      logout,
      can,
      canAny,
      canAll,
      getFieldAccess,
      navigation: sessionData?.navigation ?? [],
      isNavigationLoading: false,
      accessError: error
        ? "Could not load access. Check your connection and retry."
        : (sessionData?.user.contextError ?? null),
      retryAccess: () => {
        void refetch();
      },
      hasNavigationAccess: (key: string) =>
        Boolean(findNavigationItem(sessionData?.navigation ?? [], key)),
    }),
    [
      user,
      isPending,
      setUser,
      logout,
      can,
      canAny,
      canAll,
      getFieldAccess,
      sessionData?.navigation,
      error,
      refetch,
      sessionData?.user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
