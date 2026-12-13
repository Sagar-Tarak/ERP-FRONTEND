import type { RowData } from "@tanstack/react-table";
import type { DataTableProps } from "@/components/data-table";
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
