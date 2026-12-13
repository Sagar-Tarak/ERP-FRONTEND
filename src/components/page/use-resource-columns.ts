import { useMemo } from "react";
import type { RowData, TableOptions } from "@tanstack/react-table";
import type { DataTableFeatures } from "@/components/data-table";
import { buildResourceActionColumn } from "./resource-action-column";
import type { ResourcePermissions, RowActionConfig } from "./create-resource-config";

export function useResourceColumns<TData extends RowData>({
  columns,
  entityName,
  rowActions,
  extraRowActions,
  canEdit,
  canDelete,
  permissions,
  onEdit,
  onDelete,
}: {
  columns: TableOptions<DataTableFeatures, TData>["columns"];
  entityName: string;
  rowActions?: RowActionConfig<TData>[];
  extraRowActions?: (record: TData) => React.ReactNode;
  canEdit: boolean;
  canDelete: boolean;
  permissions?: ResourcePermissions;
  onEdit: (record: TData) => void;
  onDelete: (record: TData) => void;
}) {
  return useMemo(() => {
    if (!canEdit && !canDelete && !extraRowActions && !rowActions?.length) return columns;
    return [
      ...columns,
      buildResourceActionColumn({
        entityName,
        rowActions,
        extraRowActions,
        canEdit,
        canDelete,
        updatePermission: permissions?.update,
        deletePermission: permissions?.delete,
        onEdit,
        onDelete,
      }),
    ];
  }, [
    canDelete,
    canEdit,
    columns,
    entityName,
    extraRowActions,
    onDelete,
    onEdit,
    permissions?.delete,
    permissions?.update,
    rowActions,
  ]);
}
