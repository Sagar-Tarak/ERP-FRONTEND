export type CompanyRole =
  | "owner"
  | "admin"
  | "purchase_manager"
  | "purchase_officer"
  | "store_keeper"
  | "accounts"
  | "viewer";

export interface Company {
  authorityRevision: number;
  id: string;
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country: string;
  postalCode?: string | null;
  taxNumber?: string | null;
  defaultCurrency: string;
  timezone: string;
  fiscalYearStart: string;
  dateFormat: string;
  isActive: boolean;
  role?: CompanyRole;
  createdAt?: string;
}

export interface InviteMemberPayload {
  email: string;
  role: Exclude<CompanyRole, "owner">;
  expiresInDays?: number;
}

export interface CompanyMember {
  id: string;
  userId: string;
  role: CompanyRole;
  isActive: boolean;
  joinedAt: string;
  name: string;
  email: string;
  image?: string | null;
}

export interface CompanySubscriptionSummary {
  id: string;
  planId: string;
  planName: string;
  status: string;
  monthlyPrice: string;
  yearlyPrice: string;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}

export interface CompanyDetails {
  company: Company;
  members: CompanyMember[];
  subscription: CompanySubscriptionSummary | null;
}
