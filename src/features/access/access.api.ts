import { z } from "zod";
import { getApi, postApi, putApi } from "@/services/api";
import { navigationSchema } from "@/features/auth/api/navigation.api";
const permission = z.object({
  key: z.string(),
  module: z.string(),
  entity: z.string(),
  action: z.string(),
  label: z.string(),
  dependencies: z.array(z.string()),
});
const role = z.object({ role: z.string(), permissions: z.array(z.string()) });
export const accessSchema = z.object({
  revision: z.number().int(),
  enabledModules: z.array(z.string()),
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
export async function saveAccess(
  id: string,
  value: Pick<CompanyAccess, "revision" | "enabledModules" | "roles">,
) {
  return accessSchema.parse(
    await putApi<unknown>(`/companies/${encodeURIComponent(id)}/access`, value),
  );
}
export async function saveMemberAccess(
  id: string,
  member: CompanyAccess["members"][number],
  revision: number,
) {
  return accessSchema.parse(
    await putApi<unknown>(
      `/companies/${encodeURIComponent(id)}/access/members/${encodeURIComponent(member.id)}`,
      {
        revision,
        role: member.role,
        isActive: member.isActive,
        directDenials: member.directDenials,
        isPrimary: member.isPrimary,
      },
    ),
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
