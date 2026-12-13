import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createQueryKeys } from "@/config/query-keys";
import { api } from "@/services/api";
import type { ApiEnvelope } from "@/types";
import type { FeatureFormValues } from "./feature.schema";
import type { CompanyFeatureOverride, PlatformFeature } from "./feature.types";

export const FEATURE_FLAGS_KEYS = {
  all: [...createQueryKeys("platform").all, "features"] as const,
  overrides: (companyId: string) =>
    [...createQueryKeys("platform").all, "feature-overrides", companyId] as const,
};

export async function fetchFeatures(): Promise<PlatformFeature[]> {
  const { data } = await api.get<ApiEnvelope<PlatformFeature[]>>("/platform/features");
  return data.data;
}

export async function createFeature(payload: FeatureFormValues): Promise<PlatformFeature> {
  const { data } = await api.post<ApiEnvelope<PlatformFeature>>("/platform/features", payload);
  return data.data;
}

export async function fetchCompanyOverrides(companyId: string): Promise<CompanyFeatureOverride[]> {
  const { data } = await api.get<ApiEnvelope<CompanyFeatureOverride[]>>(
    `/platform/companies/${companyId}/overrides`,
  );
  return data.data;
}

export async function upsertCompanyOverride(
  companyId: string,
  payload: { featureKey: string; isEnabled: boolean },
): Promise<CompanyFeatureOverride> {
  const { data } = await api.put<ApiEnvelope<CompanyFeatureOverride>>(
    `/platform/companies/${companyId}/overrides`,
    payload,
  );
  return data.data;
}

export function useFeaturesQuery() {
  return useQuery({
    queryKey: FEATURE_FLAGS_KEYS.all,
    queryFn: fetchFeatures,
  });
}

export function useCreateFeatureMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createFeature,
    onSuccess: () => void qc.invalidateQueries({ queryKey: FEATURE_FLAGS_KEYS.all }),
  });
}

export function useCompanyOverridesQuery(companyId: string | null) {
  return useQuery({
    queryKey: FEATURE_FLAGS_KEYS.overrides(companyId ?? ""),
    queryFn: () =>
      companyId ? fetchCompanyOverrides(companyId) : Promise.reject(new Error("Missing companyId")),
    enabled: Boolean(companyId),
  });
}

export function useUpsertOverrideMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      featureKey,
      isEnabled,
    }: {
      companyId: string;
      featureKey: string;
      isEnabled: boolean;
    }) => upsertCompanyOverride(companyId, { featureKey, isEnabled }),
    onSuccess: (_, vars) =>
      void qc.invalidateQueries({
        queryKey: FEATURE_FLAGS_KEYS.overrides(vars.companyId),
      }),
  });
}
