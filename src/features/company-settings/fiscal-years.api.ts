import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { ApiEnvelope } from "@/types";
export type FiscalPeriod = {
  id: string;
  name: string;
  periodNumber: number;
  startDate: string;
  endDate: string;
  isLocked: boolean;
};
export type FiscalYear = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isLocked: boolean;
  isClosed: boolean;
  financialPeriods: FiscalPeriod[];
};
const key = ["company-settings", "fiscal-years"] as const;
export function useFiscalYearsQuery() {
  return useQuery({
    queryKey: key,
    queryFn: async () =>
      (await api.get<ApiEnvelope<FiscalYear[]>>("/accounting/fiscal-years")).data.data,
  });
}
function action(path: string) {
  return async () => (await api.patch<ApiEnvelope<FiscalYear>>(path)).data.data;
}
export function useFiscalAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path }: { path: string }) => action(path)(),
    onSuccess: () => void qc.invalidateQueries({ queryKey: key }),
  });
}
export function useCreateFiscalYear() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (values: {
      name: string;
      startDate: string;
      endDate: string;
      autoGenerateMonthlyPeriods: true;
    }) => (await api.post<ApiEnvelope<FiscalYear>>("/accounting/fiscal-years", values)).data.data,
    onSuccess: () => void qc.invalidateQueries({ queryKey: key }),
  });
}
