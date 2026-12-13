import type { ReactNode } from "react";
import type { RowData, TableOptions } from "@tanstack/react-table";
import { DataTable, type DataTableFeatures, type DataTableProps } from "@/components/data-table";

export interface ResourcePageTableProps<TData extends RowData> {
  data: TData[];
  columns: TableOptions<DataTableFeatures, TData>["columns"];
  getRowId: (row: TData, index: number) => string;
  entityName: string;
  isLoading: boolean;
  isRefreshing: boolean;
  error: Error | string | null;
  onRefresh?: () => void;
  searchPlaceholder: string;
  onRowClick?: (record: TData) => void;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  renderBulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode;
  serverTableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
  tableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
}

export function ResourcePageTable<TData extends RowData>(props: ResourcePageTableProps<TData>) {
  return (
    <DataTable<TData>
      data={props.data}
      columns={props.columns}
      getRowId={props.getRowId}
      enableExport
      exportFilename={props.entityName.toLowerCase().replace(/\s+/g, "-")}
      isLoading={props.isLoading}
      isRefreshing={props.isRefreshing}
      error={props.error}
      onRefresh={props.onRefresh}
      searchPlaceholder={props.searchPlaceholder}
      onRowClick={props.onRowClick}
      toolbarLeft={props.toolbarLeft}
      toolbarRight={props.toolbarRight}
      renderBulkActions={props.renderBulkActions}
      {...props.serverTableProps}
      {...props.tableProps}
    />
  );
}
