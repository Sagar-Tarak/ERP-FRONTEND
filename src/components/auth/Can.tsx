import type { ReactNode } from "react";
import { usePermission } from "@/hooks/use-permission";
import type { Permission } from "@/types";

export interface CanProps {
  permission?: Permission;
  anyOf?: Permission[];
  allOf?: Permission[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ permission, anyOf, allOf, fallback = null, children }: CanProps) {
  const { can, canAny, canAll } = usePermission();

  const allowed =
    (permission ? can(permission) : true) &&
    (anyOf ? canAny(anyOf) : true) &&
    (allOf ? canAll(allOf) : true);

  return allowed ? <>{children}</> : <>{fallback}</>;
}
