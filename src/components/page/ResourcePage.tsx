import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { RowData, TableOptions } from "@tanstack/react-table";
import { Can } from "@/components/auth/Can";
import { useConfirm } from "@/components/common";
import {
  createDataTableColumnHelper,
  DataTable,
  type DataTableFeatures,
  type DataTableProps,
} from "@/components/data-table";
import { BaseForm } from "@/components/form";
import { AppPageContainer } from "@/components/pro";
import { Button } from "@/components/ui/button";
import { useNotify } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import type { CrudHooks } from "@/services/create-crud-hooks";
import type { PaginationMode } from "@/types";
import { useResourceMutations, type ResourceApi } from "./use-resource-mutations";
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

function defaultGetRowId<TData>(row: TData, index: number): string {
  const id = (row as Record<string, unknown> | null)?.id;
  return typeof id === "string" || typeof id === "number" ? String(id) : String(index);
}

function resolveAttr<TData>(
  value: string | ((row: TData) => string) | undefined,
  row: TData,
): string | undefined {
  return typeof value === "function" ? value(row) : value;
}

function RowActionButton<TData>({ action, row }: { action: RowActionConfig<TData>; row: TData }) {
  if (action.show && !action.show(row)) return null;

  const Icon = action.icon;
  const label = resolveAttr(action.label, row) ?? action.key;
  const className = resolveAttr(action.className, row);

  const button = action.to ? (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      asChild
      aria-label={label}
      title={label}
      className={className}
    >
      <Link to={action.to(row)}>
        <Icon className="h-3.5 w-3.5" />
      </Link>
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      className={className}
      onClick={() => action.onClick?.(row)}
    >
      <Icon className="h-3.5 w-3.5" />
    </Button>
  );

  return action.permission ? <Can permission={action.permission}>{button}</Can> : button;
}

function resolvePermissionsConfig(
  permissionPrefix?: string,
  permissions?: ResourcePermissions,
): ResourcePermissions | undefined {
  if (!permissionPrefix) return permissions;
  return {
    create: `${permissionPrefix}:create`,
    update: `${permissionPrefix}:update`,
    delete: `${permissionPrefix}:delete`,
    ...permissions,
  };
}

function buildActionColumn<TData extends RowData>(opts: {
  entityName: string;
  rowActions?: RowActionConfig<TData>[];
  extraRowActions?: (record: TData) => ReactNode;
  canEdit: boolean;
  canDelete: boolean;
  updatePermission?: ResourcePermissions["update"];
  deletePermission?: ResourcePermissions["delete"];
  onEdit: (record: TData) => void;
  onDelete: (record: TData) => void;
}) {
  const helper = createDataTableColumnHelper<TData>();
  return helper.display({
    id: "__actions__",
    header: "Actions",
    size: 120,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    cell: ({ row }) => {
      const record = row.original;
      return (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {opts.rowActions?.map((action) => (
            <RowActionButton key={action.key} action={action} row={record} />
          ))}
          {opts.extraRowActions?.(record)}
          {opts.canEdit ? (
            <Can permission={opts.updatePermission}>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Edit ${opts.entityName}`}
                onClick={() => opts.onEdit(record)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </Can>
          ) : null}
          {opts.canDelete ? (
            <Can permission={opts.deletePermission}>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Delete ${opts.entityName}`}
                onClick={() => opts.onDelete(record)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Can>
          ) : null}
        </div>
      );
    },
  });
}

export function ResourcePage<
  TData extends RowData,
  TFormValues extends Record<string, unknown> = Record<string, unknown>,
>(props: ResourcePageProps<TData, TFormValues>) {
  const { config } = props;
  const title = props.title ?? config?.title ?? "";
  const entityName = props.entityName ?? config?.entityName ?? "Record";
  const columns = useMemo(
    () => props.columns ?? config?.columns ?? [],
    [config?.columns, props.columns],
  );
  const form = props.form ?? config?.form;
  const getRowId = props.getRowId ?? config?.getRowId ?? defaultGetRowId;
  const rowActions = props.rowActions ?? config?.rowActions;
  const resolvedPermissions = useMemo(
    () =>
      resolvePermissionsConfig(
        props.permissionPrefix ?? config?.permissionPrefix,
        props.permissions ?? config?.permissions,
      ),
    [config?.permissionPrefix, config?.permissions, props.permissionPrefix, props.permissions],
  );

  const notify = useNotify();
  const confirm = useConfirm();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TData | null>(null);

  const mutations = useResourceMutations<TData, TFormValues>({
    api: props.api,
    data: props.data,
    paginationMode: props.paginationMode ?? config?.paginationMode,
    defaultFilters: props.defaultFilters ?? config?.defaultFilters,
    isLoading: props.isLoading,
    isRefreshing: props.isRefreshing,
    error: props.error,
    onRefresh: props.onRefresh,
    onCreate: props.onCreate,
    onUpdate: props.onUpdate,
    onDelete: props.onDelete,
    getRowId,
    form,
  });

  const openCreate = useCallback(() => {
    setEditingRecord(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((record: TData) => {
    setEditingRecord(record);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback(
    (record: TData) => {
      if (!mutations.resolvedDelete) return;
      void confirm({
        title: `Delete ${entityName}?`,
        description: "This action cannot be undone.",
        confirmText: "Delete",
        variant: "destructive",
        onConfirm: async () => {
          try {
            await mutations.resolvedDelete?.(record);
            notify.success(`${entityName} deleted`);
          } catch (err) {
            notify.error(getApiErrorMessage(err));
          }
        },
      });
    },
    [confirm, entityName, mutations, notify],
  );

  const canEdit = Boolean(mutations.resolvedUpdate && form);
  const canDelete = Boolean(mutations.resolvedDelete);
  const hasActions = Boolean(canEdit || canDelete || props.extraRowActions || rowActions?.length);

  const mergedColumns = useMemo(() => {
    if (!hasActions) return columns;
    const actionCol = buildActionColumn<TData>({
      entityName,
      rowActions,
      extraRowActions: props.extraRowActions,
      canEdit,
      canDelete,
      updatePermission: resolvedPermissions?.update,
      deletePermission: resolvedPermissions?.delete,
      onEdit: openEdit,
      onDelete: handleDelete,
    });
    return [...(columns as TableOptions<DataTableFeatures, TData>["columns"]), actionCol];
  }, [
    canDelete,
    canEdit,
    columns,
    entityName,
    handleDelete,
    hasActions,
    openEdit,
    props.extraRowActions,
    resolvedPermissions?.delete,
    resolvedPermissions?.update,
    rowActions,
  ]);

  const initialValues = useMemo(() => {
    if (!editingRecord) return undefined;
    return form?.mapRecordToForm
      ? form.mapRecordToForm(editingRecord)
      : (editingRecord as unknown as Partial<TFormValues>);
  }, [editingRecord, form]);

  return (
    <AppPageContainer
      title={title}
      extra={
        <div className="flex items-center gap-2">
          {props.extraHeaderActions}
          {mutations.resolvedCreate && form ? (
            <Can permission={resolvedPermissions?.create}>
              <Button type="button" size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                New {entityName}
              </Button>
            </Can>
          ) : null}
        </div>
      }
    >
      <DataTable<TData>
        data={mutations.resolvedData}
        columns={mergedColumns}
        getRowId={getRowId}
        enableExport
        exportFilename={entityName.toLowerCase().replace(/\s+/g, "-")}
        isLoading={mutations.resolvedLoading}
        isRefreshing={mutations.resolvedRefreshing}
        error={mutations.resolvedError}
        onRefresh={mutations.resolvedRefresh}
        searchPlaceholder={
          props.searchPlaceholder ??
          config?.searchPlaceholder ??
          `Search ${entityName.toLowerCase()}...`
        }
        onRowClick={props.onRowClick}
        toolbarLeft={props.toolbarLeft}
        toolbarRight={props.toolbarRight}
        renderBulkActions={props.renderBulkActions}
        {...mutations.serverTableProps}
        {...(props.tableProps ?? config?.tableProps)}
      />

      {form && (mutations.resolvedCreate || mutations.resolvedUpdate) ? (
        <BaseForm<TFormValues>
          mode={form.formMode ?? "modal"}
          modalSize={form.modalSize}
          drawerSize={form.drawerSize}
          drawerSide={form.drawerSide}
          title={editingRecord ? `Edit ${entityName}` : `New ${entityName}`}
          open={formOpen}
          onOpenChange={(nextOpen) => {
            setFormOpen(nextOpen);
            if (!nextOpen) setEditingRecord(null);
          }}
          fields={form.fields}
          schema={form.schema}
          initialValues={initialValues}
          successMessage={
            editingRecord
              ? `${entityName} updated successfully`
              : `${entityName} created successfully`
          }
          onSubmit={async (values) => {
            if (editingRecord && mutations.resolvedUpdate) {
              return mutations.resolvedUpdate(editingRecord, values);
            }
            return mutations.resolvedCreate?.(values);
          }}
        />
      ) : null}
    </AppPageContainer>
  );
}
