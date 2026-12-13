import type { SessionUser } from "@/features/auth/types/auth.types";
import type { AuthUser, Permission } from "@/types";

export function mapSessionUser(sessionUser: SessionUser): AuthUser {
  const roles = sessionUser.roles ?? (sessionUser.role ? [sessionUser.role] : ["USER"]);
  const permissions = (sessionUser.permissions as Permission[] | undefined) ?? [];

  return {
    id: sessionUser.id,
    companyId: sessionUser.companyId,
    authorityRevision: sessionUser.authorityRevision,
    workflowPolicy: sessionUser.workflowPolicy,
    name: sessionUser.name,
    email: sessionUser.email,
    isSuperAdmin: sessionUser.isSuperAdmin ?? roles.includes("SUPER_ADMIN"),
    roles,
    permissions,
    companies: sessionUser.companies ?? [],
  };
}
