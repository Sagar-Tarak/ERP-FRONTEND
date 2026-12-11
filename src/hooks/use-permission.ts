import { useAuth } from "@/hooks/use-auth";

export function usePermission() {
  const { can, canAny, canAll, getFieldAccess, user } = useAuth();
  return {
    can,
    canAny,
    canAll,
    getFieldAccess,
    roles: user?.roles ?? [],
  };
}
