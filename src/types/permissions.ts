import type { WorkflowPolicy } from "@/features/access/workflow-policy";

export type Permission = "*" | `${string}:${string}`;

export type FieldAccess = "edit" | "readonly" | "hidden";

export interface CompanyMembership {
  id: string;
  name: string;
  slug: string;
  role: string;
  defaultCurrency: string;
  fiscalYearStart: string;
}

export interface AuthUser {
  companyId?: string | null;
  authorityRevision?: number;
  workflowPolicy?: WorkflowPolicy;
  id: string;
  name: string;
  email: string;
  isSuperAdmin?: boolean;
  roles: string[];
  permissions: Permission[];
  companies?: CompanyMembership[];
  fieldPermissions?: Record<string, FieldAccess>;
}
