import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { slugify } from "@/lib/format";
import { createQueryKeys } from "@/config/query-keys";
import { api } from "@/services/api";
import { createCrudHooks } from "@/services/create-crud-hooks";
import type { ApiEnvelope } from "@/types";
import type { AssignSubscriptionFormValues, PlanFormValues } from "./plan.schema";
import type { CompanySubscription, Plan } from "./plan.types";

export const PLANS_QUERY_KEYS = {
  plans: [...createQueryKeys("platform").all, "plans"] as const,
  subscriptions: [...createQueryKeys("platform").all, "subscriptions"] as const,
};

export const plansApi = createCrudHooks<Plan, PlanFormValues>({
  endpoint: "/platform/plans",
  queryKey: PLANS_QUERY_KEYS.plans,
  transformCreate: (payload) => {
    const plan = payload as PlanFormValues;
    return { ...plan, slug: slugify(plan.name) };
  },
});

export const usePlansQuery = plansApi.useList;
export const useCreatePlanMutation = plansApi.useCreate;
export const useUpdatePlanMutation = plansApi.useUpdate;
export const useDeletePlanMutation = plansApi.useDelete;

export async function fetchSubscriptions(): Promise<CompanySubscription[]> {
  const { data } = await api.get<ApiEnvelope<CompanySubscription[]>>("/platform/subscriptions");
  return data.data;
}

export async function assignSubscription(payload: AssignSubscriptionFormValues): Promise<unknown> {
  const { data } = await api.post("/platform/subscriptions", payload);
  return data;
}

export function useSubscriptionsQuery() {
  return useQuery({
    queryKey: PLANS_QUERY_KEYS.subscriptions,
    queryFn: fetchSubscriptions,
  });
}

export function useAssignSubscriptionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: assignSubscription,
    onSuccess: () => void qc.invalidateQueries({ queryKey: PLANS_QUERY_KEYS.subscriptions }),
  });
}
