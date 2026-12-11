import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RowData } from "@tanstack/react-table";
import type { DataTableProps } from "@/components/data-table";
import { useTableQuery } from "@/hooks";
import type { CrudHooks } from "@/services/create-crud-hooks";
import type { PaginationMode } from "@/types";
import type { ResourceFormConfig } from "./create-resource-config";

export type ResourceApi<TData extends RowData, TFormValues extends Record<string, unknown>> = Pick<
  CrudHooks<TData & { id: string }, TFormValues, Partial<TFormValues>>,
  "queryKey" | "list"
> &
  Partial<
    Pick<
      CrudHooks<TData & { id: string }, TFormValues, Partial<TFormValues>>,
      "listPage" | "create" | "update" | "remove"
    >
  >;

export interface ResourceMutationsOptions<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
> {
  api?: ResourceApi<TData, TFormValues>;
  data?: TData[];
  paginationMode?: PaginationMode;
  defaultFilters?: Record<string, unknown>;
  isLoading?: boolean;
  isRefreshing?: boolean;
  error?: Error | string | null;
  onRefresh?: () => void;
  onCreate?: (values: TFormValues) => Promise<unknown>;
  onUpdate?: (record: TData, values: TFormValues) => Promise<unknown>;
  onDelete?: (record: TData) => Promise<unknown>;
  getRowId: (row: TData, index: number) => string;
  form?: ResourceFormConfig<TFormValues, TData>;
}

export interface ResourceMutationsResult<TData extends RowData, TFormValues> {
  resolvedData: TData[];
  resolvedLoading: boolean;
  resolvedRefreshing: boolean;
  resolvedError: Error | string | null;
  resolvedRefresh?: () => void;
  serverTableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
  resolvedCreate?: (values: TFormValues) => Promise<unknown>;
  resolvedUpdate?: (row: TData, values: TFormValues) => Promise<unknown>;
  resolvedDelete?: (row: TData) => Promise<unknown>;
}

function orMissing(label: string) {
  return Promise.reject(new Error(`Missing ${label}`));
}

export function useResourceMutations<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>(
  options: ResourceMutationsOptions<TData, TFormValues>,
): ResourceMutationsResult<TData, TFormValues> {
  const { api, data, getRowId, paginationMode = "client", defaultFilters } = options;
  const queryClient = useQueryClient();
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

  const invalidate = useCallback(() => {
    if (api) void queryClient.invalidateQueries({ queryKey: api.queryKey });
  }, [api, queryClient]);

  const createMut = useMutation({
    mutationFn: (values: TFormValues) =>
      api?.create ? api.create(values) : orMissing("api.create"),
    onSuccess: invalidate,
  });

  const updateMut = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<TFormValues> }) =>
      api?.update ? api.update(id, values) : orMissing("api.update"),
    onSuccess: invalidate,
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => (api?.remove ? api.remove(id) : orMissing("api.remove")),
    onSuccess: invalidate,
  });

  const activeQuery = useServerTable ? serverQuery : clientQuery;
  const apiRefresh = api ? () => void activeQuery.refetch() : undefined;

  return {
    resolvedData: data ?? (activeQuery.data as TData[] | undefined) ?? [],
    resolvedLoading: options.isLoading ?? (Boolean(api) && activeQuery.isLoading),
    resolvedRefreshing: options.isRefreshing ?? (Boolean(api) && activeQuery.isFetching),
    resolvedError: options.error ?? (api ? activeQuery.error : null),
    resolvedRefresh: options.onRefresh ?? apiRefresh,
    serverTableProps: useServerTable
      ? (serverQuery.tableProps as Partial<Omit<DataTableProps<TData>, "data" | "columns">>)
      : undefined,
    resolvedCreate: options.onCreate ?? (api?.create ? createMut.mutateAsync : undefined),
    resolvedUpdate:
      options.onUpdate ??
      (api?.update
        ? (row: TData, values: TFormValues) =>
            updateMut.mutateAsync({ id: getRowId(row, 0), values })
        : undefined),
    resolvedDelete:
      options.onDelete ??
      (api?.remove ? (row: TData) => deleteMut.mutateAsync(getRowId(row, 0)) : undefined),
  };
}
