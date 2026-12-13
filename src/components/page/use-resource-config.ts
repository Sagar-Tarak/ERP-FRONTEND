import type { RowData, TableOptions } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table";
import type {
  ResourceConfig,
  ResourceFormConfig,
  ResourcePermissions,
  RowActionConfig,
} from "./create-resource-config";

function defaultGetRowId<TData>(row: TData, index: number): string {
  const id = (row as Record<string, unknown> | null)?.id;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
}

function resolvePermissions(permissionPrefix?: string, permissions?: ResourcePermissions) {
  if (!permissionPrefix) return permissions;
  return {
    create: `${permissionPrefix}:create`,
    update: `${permissionPrefix}:update`,
    delete: `${permissionPrefix}:delete`,
    ...permissions,
  } as ResourcePermissions;
}

type ResourceConfigOverrides<TData extends RowData, TFormValues extends Record<string, unknown>> = {
  config?: ResourceConfig<TData, TFormValues>;
  title?: string;
  entityName?: string;
  columns?: TableOptions<DataTableFeatures, TData>["columns"];
  getRowId?: (row: TData, index: number) => string;
  form?: ResourceFormConfig<TFormValues, TData>;
  permissionPrefix?: string;
  permissions?: ResourcePermissions;
  rowActions?: RowActionConfig<TData>[];
};

function resolveTableConfig<TData extends RowData, TFormValues extends Record<string, unknown>>(
  props: ResourceConfigOverrides<TData, TFormValues>,
) {
  const config = props.config;
  return {
    columns: props.columns ?? config?.columns ?? [],
    getRowId: props.getRowId ?? config?.getRowId ?? defaultGetRowId,
    rowActions: props.rowActions ?? config?.rowActions,
  };
}

export function useResourceConfig<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>(props: ResourceConfigOverrides<TData, TFormValues>) {
  const config = props.config;
  return {
    title: props.title ?? config?.title ?? "",
    entityName: props.entityName ?? config?.entityName ?? "Record",
    ...resolveTableConfig(props),
    form: props.form ?? config?.form,
    permissions: resolvePermissions(
      props.permissionPrefix ?? config?.permissionPrefix,
      props.permissions ?? config?.permissions,
    ),
  };
}
