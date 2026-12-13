import type { RowData } from "@tanstack/react-table";
import type { DataTableProps } from "@/components/data-table";
import { useResourceCrudMutations } from "./resource-crud-mutations";
import { useResourceQueryState } from "./resource-query-state";
import type { ResourceMutationsOptions, ResourceMutationsResult } from "./resource-types";

export type {
  ResourceApi,
  ResourceMutationsOptions,
  ResourceMutationsResult,
} from "./resource-types";

export function useResourceMutations<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>(
  options: ResourceMutationsOptions<TData, TFormValues>,
): ResourceMutationsResult<TData, TFormValues> {
  const { api, data, getRowId } = options;
  const queryState = useResourceQueryState(options);
  const mutations = useResourceCrudMutations(api, queryState.invalidate, getRowId);
  const activeQuery = queryState.activeQuery;
  const resolvedData = data ?? (activeQuery.data as TData[] | undefined) ?? [];
  return {
    resolvedData,
    resolvedLoading: options.isLoading ?? (Boolean(api) && activeQuery.isLoading),
    resolvedRefreshing: options.isRefreshing ?? (Boolean(api) && activeQuery.isFetching),
    resolvedError: options.error ?? (api ? activeQuery.error : null),
    resolvedRefresh: options.onRefresh ?? (api ? () => void activeQuery.refetch() : undefined),
    serverTableProps: queryState.useServerTable
      ? (queryState.serverQuery.tableProps as Partial<
          Omit<DataTableProps<TData>, "data" | "columns">
        >)
      : undefined,
    resolvedCreate: options.onCreate ?? mutations.create,
    resolvedUpdate: options.onUpdate ?? mutations.update,
    resolvedDelete: options.onDelete ?? mutations.remove,
  };
}
