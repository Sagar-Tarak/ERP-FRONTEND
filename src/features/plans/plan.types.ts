export type PlanStatus = "active" | "inactive" | "deprecated";
export type SubscriptionStatus = "trial" | "active" | "past_due" | "cancelled" | "expired";

export interface Plan {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  monthlyPrice: string;
  yearlyPrice: string;
  status: PlanStatus;
  sortOrder: number;
  isPublic: boolean;
  createdAt?: string;
}

export interface CompanySubscription {
  id: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  updatedAt: string;
}
