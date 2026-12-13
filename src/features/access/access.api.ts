import { z } from "zod";
import { getApi, postApi, putApi } from "@/services/api";
import { navigationSchema } from "@/features/auth/api/navigation.api";
import { workflowPolicySchema } from "./workflow-policy";
const permission = z.object({
  key: z.string(),
  module: z.string(),
  entitlement: z.string(),
  entity: z.string(),
  action: z.string(),
  label: z.string(),
  dependencies: z.array(z.string()),
});
const role = z.object({ role: z.string(), permissions: z.array(z.string()) });
export const accessSchema = z.object({
  revision: z.number().int(),
  enabledModules: z.array(z.string()),
  workflowPolicy: workflowPolicySchema,
  granularEntitlements: z.boolean(),
  workflowPresets: z.record(
    z.string(),
    z.object({ enabledModules: z.array(z.string()), workflowPolicy: workflowPolicySchema }),
  ),
  roles: z.array(role),
  catalog: z.object({
    modules: z.array(z.object({ key: z.string(), label: z.string() })),
    permissions: z.array(permission),
  }),
  members: z.array(
    z.object({
      id: z.string(),
      userId: z.string(),
      name: z.string(),
      email: z.string(),
      role: z.string(),
      isActive: z.boolean(),
      isPrimary: z.boolean(),
      inherited: z.array(z.string()),
      directDenials: z.array(z.string()),
      permissions: z.array(z.string()),
      unavailable: z.array(z.string()),
    }),
  ),
  audit: z.array(
    z.object({
      id: z.string(),
      userId: z.string().nullable(),
      createdAt: z.string(),
      oldValues: z.unknown(),
      newValues: z.unknown(),
    }),
  ),
});
export const previewAccessSchema = z.object({
  role: z.string(),
  enabledModules: z.array(z.string()),
  permissions: z.array(z.string()),
  unavailable: z.array(z.string()),
  navigation: navigationSchema,
});
export type CompanyAccess = z.infer<typeof accessSchema>;
export type AccessPreview = z.infer<typeof previewAccessSchema>;
export async function getAccess(id: string) {
  return accessSchema.parse(await getApi<unknown>(`/companies/${encodeURIComponent(id)}/access`));
}
export async function saveCompanyModules(
  id: string,
  value: Pick<CompanyAccess, "revision" | "enabledModules" | "workflowPolicy">,
) {
  return accessSchema.parse(
    await putApi<unknown>(`/companies/${encodeURIComponent(id)}/access/modules`, value),
  );
}
export async function getCurrentCompanyAccess() {
  return accessSchema.parse(await getApi<unknown>("/companies/current/access"));
}
export async function saveCurrentCompanyRoles(value: Pick<CompanyAccess, "revision" | "roles">) {
  return accessSchema.parse(await putApi<unknown>("/companies/current/access/roles", value));
}
export async function saveCurrentMemberAccess(
  member: CompanyAccess["members"][number],
  revision: number,
) {
  return accessSchema.parse(
    await putApi<unknown>(`/companies/current/access/members/${encodeURIComponent(member.id)}`, {
      revision,
      role: member.role,
      isActive: member.isActive,
      directDenials: member.directDenials,
    }),
  );
}
export async function previewAccess(
  id: string,
  payload: {
    role: string;
    enabledModules?: string[];
    rolePermissions?: string[];
    directDenials?: string[];
    isActive?: boolean;
  },
) {
  return previewAccessSchema.parse(
    await postApi<unknown>(`/companies/${encodeURIComponent(id)}/access/preview`, payload),
  );
}
