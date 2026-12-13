import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { slugify } from "@/lib/format";
import { createQueryKeys } from "@/config/query-keys";
import { api } from "@/services/api";
import { createCrudHooks } from "@/services/create-crud-hooks";
import type { ApiEnvelope } from "@/types";
import type {
  CompanyFormValues,
  CreateCompanyUserFormValues,
  InviteMemberFormValues,
} from "./company.schema";
import type { Company, CompanyDetails, CompanyMember, CompanyRole } from "./company.types";

export const COMPANIES_QUERY_KEYS = {
  ...createQueryKeys("companies"),
};

const baseCompaniesCrud = createCrudHooks<Company, CompanyFormValues>({
  endpoint: "/companies",
  queryKey: COMPANIES_QUERY_KEYS.all,
  transformCreate: (payload) => {
    const company = payload as CompanyFormValues;
    return { ...company, slug: slugify(company.name) };
  },
});

export const companiesApi = {
  queryKey: baseCompaniesCrud.queryKey,
  list: baseCompaniesCrud.list,
  create: baseCompaniesCrud.create,
  update: baseCompaniesCrud.update,
};

export const useCompaniesQuery = baseCompaniesCrud.useList;
export const useCreateCompanyMutation = baseCompaniesCrud.useCreate;
export const useUpdateCompanyMutation = baseCompaniesCrud.useUpdate;

export async function setCompanyStatus(companyId: string, isActive: boolean): Promise<Company> {
  const { data } = await api.patch<ApiEnvelope<Company>>(`/companies/${companyId}/status`, {
    isActive,
  });
  return data.data;
}

export async function inviteCompanyMember(
  companyId: string,
  payload: InviteMemberFormValues,
): Promise<unknown> {
  const { data } = await api.post(`/companies/${companyId}/invitations`, payload);
  return data;
}

export function useSetCompanyStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      setCompanyStatus(id, isActive),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["company-access"] });
      void queryClient.invalidateQueries({ queryKey: COMPANIES_QUERY_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: COMPANIES_QUERY_KEYS.detail(vars.id) });
    },
  });
}

export function useInviteMemberMutation() {
  return useMutation({
    mutationFn: ({ companyId, values }: { companyId: string; values: InviteMemberFormValues }) =>
      inviteCompanyMember(companyId, values),
  });
}

export async function fetchCompanyDetails(companyId: string): Promise<CompanyDetails> {
  const { data } = await api.get<ApiEnvelope<CompanyDetails>>(`/companies/${companyId}`);
  return data.data;
}

export async function createCompanyUser(
  companyId: string,
  payload: CreateCompanyUserFormValues,
): Promise<CompanyMember> {
  const { data } = await api.post<ApiEnvelope<CompanyMember>>(
    `/companies/${companyId}/users`,
    payload,
  );
  return data.data;
}

export async function updateCompanyMember(
  companyId: string,
  memberId: string,
  payload: { role?: CompanyRole; isActive?: boolean; revision: number },
): Promise<CompanyMember> {
  const { data } = await api.put<ApiEnvelope<CompanyMember>>(
    `/companies/${companyId}/users/${memberId}`,
    payload,
  );
  return data.data;
}

export function useCompanyDetailsQuery(companyId: string | undefined) {
  return useQuery({
    queryKey: COMPANIES_QUERY_KEYS.detail(companyId ?? ""),
    queryFn: () =>
      companyId ? fetchCompanyDetails(companyId) : Promise.reject(new Error("Missing companyId")),
    enabled: Boolean(companyId),
  });
}

export function useCreateCompanyUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      values,
    }: {
      companyId: string;
      values: CreateCompanyUserFormValues;
    }) => createCompanyUser(companyId, values),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["company-access"] });
      void queryClient.invalidateQueries({
        queryKey: COMPANIES_QUERY_KEYS.detail(vars.companyId),
      });
    },
  });
}

export function useUpdateCompanyMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      memberId,
      values,
    }: {
      companyId: string;
      memberId: string;
      values: { role?: CompanyRole; isActive?: boolean; revision: number };
    }) => updateCompanyMember(companyId, memberId, values),
    onSuccess: (_, vars) => {
      void queryClient.invalidateQueries({ queryKey: ["company-access"] });
      void queryClient.invalidateQueries({
        queryKey: COMPANIES_QUERY_KEYS.detail(vars.companyId),
      });
    },
  });
}
