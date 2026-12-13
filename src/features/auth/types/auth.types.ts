import type { NavigationNode } from "@/config/navigation";
import type { CompanyMembership } from "@/types";
import type { WorkflowPolicy } from "@/features/access/workflow-policy";

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SessionUser {
  companyId?: string | null;
  contextError?: string | null;
  authorityRevision?: number;
  workflowPolicy?: WorkflowPolicy;
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  isSuperAdmin?: boolean;
  role?: string;
  roles?: string[];
  permissions?: string[];
  companies?: CompanyMembership[];
}

export interface BetterAuthSessionResponse {
  navigation?: NavigationNode[];
  user: SessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}
