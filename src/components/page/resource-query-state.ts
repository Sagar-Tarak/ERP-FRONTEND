import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { RowData } from "@tanstack/react-table";
import type { DataTableProps } from "@/components/data-table";
import { useTableQuery } from "@/hooks";
import type { ResourceMutationsOptions } from "./resource-types";

export function useResourceQueryState<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>(options: ResourceMutationsOptions<TData, TFormValues>) {
  const { api, data, paginationMode = "client", defaultFilters } = options;
  const useServerTable =
    paginationMode !== "client" && Boolean(api?.listPage) && data === undefined;
  const clientQuery = useQuery({
    queryKey: api?.queryKey ?? ["__resource_noop__"],
    queryFn: api ? api.list : async () => [] as (TData & { id: string })[],
    enabled: Boolean(api) && !useServerTable && data === undefined,
  });
  const serverQuery = useTableQuery<TData & { id: string }>({
    queryKey: api?.queryKey ?? ["__resource_server_noop__"],
    mode: paginationMode,
    filters: defaultFilters,
    queryFn: (params) => (api?.listPage ? api.listPage(params) : Promise.resolve([])),
    enabled: useServerTable,
  });
  const activeQuery = useServerTable ? serverQuery : clientQuery;
  const queryClient = useQueryClient();
  const invalidate = () => {
    if (api) void queryClient.invalidateQueries({ queryKey: api.queryKey });
  };
  return { useServerTable, activeQuery, serverQuery, invalidate } as const;
}

export type ResourceServerTableProps<TData extends RowData> = Partial<
  Omit<DataTableProps<TData>, "data" | "columns">
>;
