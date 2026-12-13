import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApi, postApi } from "@/services/api";
import { createCrudHooks, createOptionsFetcher } from "@/services/create-crud-hooks";
import type { CreatePurchaseRequestPayload, PurchaseRequest } from "./purchase-requests.types";

const ENDPOINT = "/procurement/purchase-requests";
export const PR_QUERY_KEYS = {
  all: ["purchase-requests"] as const,
  detail: (id: string) => ["purchase-requests", "detail", id] as const,
};

export const purchaseRequestsApi = createCrudHooks<PurchaseRequest, CreatePurchaseRequestPayload>({
  endpoint: ENDPOINT,
  queryKey: PR_QUERY_KEYS.all,
});

export function usePurchaseRequestQuery(id?: string) {
  return useQuery({
    queryKey: PR_QUERY_KEYS.detail(id ?? "new"),
    queryFn: () => getApi<PurchaseRequest>(`${ENDPOINT}/${id}`),
    enabled: Boolean(id),
  });
}

function usePrTransition(
  actionPath: (id: string) => string,
  buildBody?: (reason?: string) => unknown,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      postApi<PurchaseRequest>(actionPath(id), buildBody ? buildBody(reason) : undefined),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: PR_QUERY_KEYS.all });
      qc.setQueryData(PR_QUERY_KEYS.detail(updated.id), updated);
    },
  });
}

export const useSubmitPurchaseRequest = () => usePrTransition((id) => `${ENDPOINT}/${id}/submit`);
export const useApprovePurchaseRequest = () => usePrTransition((id) => `${ENDPOINT}/${id}/approve`);
export const useRejectPurchaseRequest = () =>
  usePrTransition(
    (id) => `${ENDPOINT}/${id}/reject`,
    (reason) => ({ reason }),
  );
export const useCancelPurchaseRequest = () => usePrTransition((id) => `${ENDPOINT}/${id}/cancel`);

type LookupRow = { id: string; name: string; code?: string; abbreviation?: string };

export const fetchDepartmentOptions = createOptionsFetcher<LookupRow>(
  "/masters/departments/lookup",
  (row) => ({ value: row.id, label: row.code ? `${row.code} — ${row.name}` : row.name }),
);

export const fetchCostCenterOptions = createOptionsFetcher<LookupRow>(
  "/masters/cost-centers/lookup",
  (row) => ({ value: row.id, label: row.code ? `${row.code} — ${row.name}` : row.name }),
);

export const fetchItemOptions = createOptionsFetcher<LookupRow>("/masters/items/lookup", (row) => ({
  value: row.id,
  label: row.code ? `${row.code} — ${row.name}` : row.name,
}));

export const fetchUomOptions = createOptionsFetcher<LookupRow>("/masters/uom/lookup", (row) => ({
  value: row.id,
  label: row.abbreviation ? `${row.name} (${row.abbreviation})` : row.name,
}));
