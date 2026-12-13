import type { ReactNode } from "react";
import type { RowData, TableOptions } from "@tanstack/react-table";
import type { DataTableFeatures, DataTableProps } from "@/components/data-table";
import type { CrudHooks } from "@/services/create-crud-hooks";
import type { PaginationMode } from "@/types";
import { ResourcePageContent } from "./ResourcePageContent";
import { useResourceConfig } from "./use-resource-config";
import { useResourceMutations, type ResourceApi } from "./use-resource-mutations";
import { useResourceColumns } from "./use-resource-columns";
import { useResourcePageState } from "./use-resource-page-state";
import { useResourceSubmit } from "./use-resource-submit";
import type {
  ResourceConfig,
  ResourceFormConfig,
  ResourcePermissions,
  RowActionConfig,
} from "./create-resource-config";

export interface ResourcePageProps<
  TData extends RowData,
  TFormValues extends Record<string, unknown> = Record<string, unknown>,
> {
  config?: ResourceConfig<TData, TFormValues>;
  title?: string;
  entityName?: string;
  api?:
    | CrudHooks<TData & { id: string }, TFormValues, Partial<TFormValues>>
    | ResourceApi<TData, TFormValues>;
  data?: TData[];
  columns?: TableOptions<DataTableFeatures, TData>["columns"];
  getRowId?: (row: TData, index: number) => string;
  isLoading?: boolean;
  isRefreshing?: boolean;
  error?: Error | string | null;
  onRefresh?: () => void;
  searchPlaceholder?: string;
  paginationMode?: PaginationMode;
  defaultFilters?: Record<string, unknown>;
  tableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
  form?: ResourceFormConfig<TFormValues, TData>;
  permissionPrefix?: string;
  permissions?: ResourcePermissions;
  onCreate?: (values: TFormValues) => Promise<unknown>;
  onUpdate?: (record: TData, values: TFormValues) => Promise<unknown>;
  onDelete?: (record: TData) => Promise<unknown>;
  onRowClick?: (record: TData) => void;
  extraHeaderActions?: ReactNode;
  rowActions?: RowActionConfig<TData>[];
  extraRowActions?: (record: TData) => ReactNode;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  renderBulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode;
}

export function ResourcePage<
  TData extends RowData,
  TFormValues extends Record<string, unknown> = Record<string, unknown>,
>(props: ResourcePageProps<TData, TFormValues>) {
  const resolved = useResourceConfig(props);
  const mutations = useResourceMutations({
    api: props.api,
    data: props.data,
    paginationMode: props.paginationMode ?? props.config?.paginationMode,
    defaultFilters: props.defaultFilters ?? props.config?.defaultFilters,
    isLoading: props.isLoading,
    isRefreshing: props.isRefreshing,
    error: props.error,
    onRefresh: props.onRefresh,
    onCreate: props.onCreate,
    onUpdate: props.onUpdate,
    onDelete: props.onDelete,
    getRowId: resolved.getRowId,
    form: resolved.form,
  });
  const pageState = useResourcePageState({
    entityName: resolved.entityName,
    form: resolved.form,
    resolvedDelete: mutations.resolvedDelete,
  });
  const columns = useResourceColumns({
    columns: resolved.columns,
    entityName: resolved.entityName,
    rowActions: resolved.rowActions,
    extraRowActions: props.extraRowActions,
    canEdit: Boolean(mutations.resolvedUpdate && resolved.form),
    canDelete: Boolean(mutations.resolvedDelete),
    permissions: resolved.permissions,
    onEdit: pageState.openEdit,
    onDelete: pageState.handleDelete,
  });
  const submit = useResourceSubmit({ editingRecord: pageState.editingRecord, mutations });
  return (
    <ResourcePageContent
      title={resolved.title}
      entityName={resolved.entityName}
      columns={columns}
      getRowId={resolved.getRowId}
      form={resolved.form}
      permissions={resolved.permissions}
      extraHeaderActions={props.extraHeaderActions}
      mutations={mutations}
      tableProps={props.tableProps ?? props.config?.tableProps}
      searchPlaceholder={props.searchPlaceholder ?? props.config?.searchPlaceholder}
      onRowClick={props.onRowClick}
      toolbarLeft={props.toolbarLeft}
      toolbarRight={props.toolbarRight}
      renderBulkActions={props.renderBulkActions}
      pageState={pageState}
      submit={submit}
    />
  );
}
