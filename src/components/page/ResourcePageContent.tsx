import type { ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";
import type { TableOptions } from "@tanstack/react-table";
import type { DataTableFeatures, DataTableProps } from "@/components/data-table";
import { AppPageContainer } from "@/components/pro";
import { ResourcePageEditor } from "./ResourcePageEditor";
import { ResourcePageHeader } from "./ResourcePageHeader";
import { ResourcePageTable } from "./ResourcePageTable";
import type {
  ResourceFormConfig,
  ResourcePermissions,
  RowActionConfig,
} from "./create-resource-config";
import type { ResourceMutationsResult } from "./resource-types";

export function ResourcePageContent<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>({
  title,
  entityName,
  columns,
  getRowId,
  form,
  permissions,
  extraHeaderActions,
  mutations,
  tableProps,
  searchPlaceholder,
  onRowClick,
  toolbarLeft,
  toolbarRight,
  renderBulkActions,
  pageState,
  submit,
}: {
  title: string;
  entityName: string;
  columns: TableOptions<DataTableFeatures, TData>["columns"];
  getRowId: (row: TData, index: number) => string;
  form?: ResourceFormConfig<TFormValues, TData>;
  permissions?: ResourcePermissions;
  rowActions?: RowActionConfig<TData>[];
  extraHeaderActions?: ReactNode;
  extraRowActions?: (record: TData) => ReactNode;
  mutations: ResourceMutationsResult<TData, TFormValues>;
  tableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
  searchPlaceholder?: string;
  onRowClick?: (record: TData) => void;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  renderBulkActions?: (rows: TData[], clear: () => void) => ReactNode;
  pageState: {
    formOpen: boolean;
    editingRecord: TData | null;
    initialValues?: Partial<TFormValues>;
    openCreate: () => void;
    openEdit: (row: TData) => void;
    handleDelete: (row: TData) => void;
    closeForm: (open: boolean) => void;
  };
  submit: (values: TFormValues) => Promise<unknown>;
}) {
  return (
    <AppPageContainer
      title={title}
      extra={
        <ResourcePageHeader
          extra={extraHeaderActions}
          canCreate={Boolean(mutations.resolvedCreate && form)}
          permission={permissions?.create}
          entityName={entityName}
          onCreate={pageState.openCreate}
        />
      }
    >
      <ResourcePageTable
        data={mutations.resolvedData}
        columns={columns}
        getRowId={getRowId}
        entityName={entityName}
        isLoading={mutations.resolvedLoading}
        isRefreshing={mutations.resolvedRefreshing}
        error={mutations.resolvedError}
        onRefresh={mutations.resolvedRefresh}
        searchPlaceholder={searchPlaceholder ?? `Search ${entityName.toLowerCase()}...`}
        onRowClick={onRowClick}
        toolbarLeft={toolbarLeft}
        toolbarRight={toolbarRight}
        renderBulkActions={renderBulkActions}
        serverTableProps={mutations.serverTableProps}
        tableProps={tableProps}
      />
      {form && (mutations.resolvedCreate || mutations.resolvedUpdate) ? (
        <ResourcePageEditor
          form={form}
          entityName={entityName}
          open={pageState.formOpen}
          editingRecord={pageState.editingRecord}
          initialValues={pageState.initialValues}
          onOpenChange={pageState.closeForm}
          onSubmit={submit}
        />
      ) : null}
    </AppPageContainer>
  );
}
