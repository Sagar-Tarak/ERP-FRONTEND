import type { RowData, TableOptions } from "@tanstack/react-table";
import type { ZodObject, ZodRawShape } from "zod";
import type { AppDrawerSide, AppDrawerSize, AppModalSize } from "@/components/common";
import type { DataTableFeatures, DataTableProps } from "@/components/data-table";
import type { FieldConfig } from "@/components/form";
import type { PaginationMode, Permission } from "@/types";
import type { LucideIcon } from "lucide-react";

export interface ResourceFormConfig<
  TFormValues extends Record<string, unknown>,
  TData extends RowData = RowData,
> {
  formMode?: "modal" | "drawer";
  modalSize?: AppModalSize;
  drawerSize?: AppDrawerSize;
  drawerSide?: AppDrawerSide;
  fields: FieldConfig<TFormValues>[];
  schema?: ZodObject<ZodRawShape>;
  editFields?: FieldConfig<TFormValues>[];
  editSchema?: ZodObject<ZodRawShape>;
  mapRecordToForm?: (record: TData) => Partial<TFormValues>;
}

export interface ResourcePermissions {
  create?: Permission;
  update?: Permission;
  delete?: Permission;
}

export interface RowActionConfig<TData> {
  key: string;
  label: string | ((row: TData) => string);
  icon: LucideIcon;
  permission?: Permission;
  show?: (row: TData) => boolean;
  onClick?: (row: TData) => void;
  to?: (row: TData) => string;
  className?: string | ((row: TData) => string);
}

export interface ResourceConfig<
  TData extends RowData,
  TFormValues extends Record<string, unknown> = Record<string, unknown>,
> {
  title: string;
  entityName: string;
  permissionPrefix?: string;
  permissions?: ResourcePermissions;
  columns: TableOptions<DataTableFeatures, TData>["columns"];
  form?: ResourceFormConfig<TFormValues, TData>;
  rowActions?: RowActionConfig<TData>[];
  paginationMode?: PaginationMode;
  defaultFilters?: Record<string, unknown>;
  tableProps?: Partial<Omit<DataTableProps<TData>, "data" | "columns">>;
  searchPlaceholder?: string;
  getRowId?: (row: TData, index: number) => string;
}

export function createResourceConfig<
  TData extends RowData,
  TFormValues extends Record<string, unknown> = Record<string, unknown>,
>(config: ResourceConfig<TData, TFormValues>): ResourceConfig<TData, TFormValues> {
  return config;
}
