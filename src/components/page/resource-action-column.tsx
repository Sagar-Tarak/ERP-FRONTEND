import { Pencil, Trash2 } from "lucide-react";
import type { RowData, TableOptions } from "@tanstack/react-table";
import { Can } from "@/components/auth/Can";
import { createDataTableColumnHelper, type DataTableFeatures } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import type { ResourcePermissions, RowActionConfig } from "./create-resource-config";
import { ResourceActionButton } from "./resource-action-button";

export function buildResourceActionColumn<TData extends RowData>(opts: {
  entityName: string;
  rowActions?: RowActionConfig<TData>[];
  extraRowActions?: (record: TData) => React.ReactNode;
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
    size: 92,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    cell: ({ row }) => {
      const record = row.original;
      return (
        <div className="flex items-center gap-1" onClick={(event) => event.stopPropagation()}>
          {opts.rowActions?.map((action) => (
            <ResourceActionButton key={action.key} action={action} row={record} />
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
                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Can>
          ) : null}
        </div>
      );
    },
  }) as TableOptions<DataTableFeatures, TData>["columns"][number];
}
