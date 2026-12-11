export interface PlatformFeature {
  key: string;
  name: string;
  description?: string | null;
  category: "purchase" | "finance" | "admin";
  defaultValue: boolean;
  isActive: boolean;
}

export interface CompanyFeatureOverride {
  id: string;
  companyId: string;
  featureKey: string;
  isEnabled: boolean;
  limitValue?: number | null;
  reason?: string | null;
  expiresAt?: string | null;
}
