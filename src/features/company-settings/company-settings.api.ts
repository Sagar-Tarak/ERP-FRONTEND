import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createQueryKeys } from "@/config/query-keys";
import { AUTH_QUERY_KEYS } from "@/features/auth/api/auth.api";
import type { CompanyFormValues } from "@/features/companies";
import { api } from "@/services/api";
import type { ApiEnvelope } from "@/types";
import type {
  AccountingSettingsFormValues,
  CodeConfigurationFormValues,
} from "./company-settings.schema";
import type {
  AccountLookupItem,
  CodeConfiguration,
  CompanyAccountingSettings,
  CompanyProfile,
} from "./company-settings.types";

const settingsKeys = createQueryKeys("company-settings");

export const COMPANY_SETTINGS_KEYS = {
  profile: [...settingsKeys.all, "profile"] as const,
  accounting: [...settingsKeys.all, "accounting"] as const,
  ledgers: [...settingsKeys.all, "ledgers"] as const,
  bankAccounts: [...settingsKeys.all, "bank-accounts"] as const,
  codeConfigs: [...settingsKeys.all, "code-configs"] as const,
};

export function useCurrentCompanyQuery() {
  return useQuery({
    queryKey: COMPANY_SETTINGS_KEYS.profile,
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<CompanyProfile>>("/companies/current");
      return data.data;
    },
  });
}

export function useUpdateCurrentCompanyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: CompanyFormValues) => {
      const { data } = await api.put<ApiEnvelope<CompanyProfile>>("/companies/current", values);
      return data.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: COMPANY_SETTINGS_KEYS.profile });
      void qc.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.session });
    },
  });
}

export function useAccountingSettingsQuery() {
  return useQuery({
    queryKey: COMPANY_SETTINGS_KEYS.accounting,
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<CompanyAccountingSettings>>(
        "/companies/accounting-settings",
      );
      return data.data;
    },
  });
}

export function useUpdateAccountingSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: AccountingSettingsFormValues) => {
      const { data } = await api.put<ApiEnvelope<CompanyAccountingSettings>>(
        "/companies/accounting-settings",
        values,
      );
      return data.data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: COMPANY_SETTINGS_KEYS.accounting }),
  });
}

export function useLedgerOptionsQuery() {
  return useQuery({
    queryKey: COMPANY_SETTINGS_KEYS.ledgers,
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<AccountLookupItem[]>>("/masters/ledgers/lookup");
      return data.data;
    },
  });
}

export function useBankAccountOptionsQuery() {
  return useQuery({
    queryKey: COMPANY_SETTINGS_KEYS.bankAccounts,
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<AccountLookupItem[]>>(
        "/masters/bank-accounts/lookup",
      );
      return data.data;
    },
  });
}

export function useCodeConfigurationsQuery() {
  return useQuery({
    queryKey: COMPANY_SETTINGS_KEYS.codeConfigs,
    queryFn: async () => {
      const { data } = await api.get<ApiEnvelope<CodeConfiguration[]>>("/code-configurations");
      return data.data;
    },
  });
}

export function useUpsertCodeConfigurationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      module,
      values,
    }: {
      module: string;
      values: CodeConfigurationFormValues;
    }) => {
      const { data } = await api.put<ApiEnvelope<CodeConfiguration>>(
        `/code-configurations/${module}`,
        values,
      );
      return data.data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: COMPANY_SETTINGS_KEYS.codeConfigs }),
  });
}

export function useResetCodeConfigurationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (module: string) => {
      const { data } = await api.delete<ApiEnvelope<CodeConfiguration>>(
        `/code-configurations/${module}`,
      );
      return data.data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: COMPANY_SETTINGS_KEYS.codeConfigs }),
  });
}
