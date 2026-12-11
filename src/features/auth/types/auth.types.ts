import type { CompanyMembership } from "@/types";

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SessionUser {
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
  user: SessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}
