import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";
import type { RowData, TableOptions } from "@tanstack/react-table";
import { Can } from "@/components/auth/Can";
import { createDataTableColumnHelper, type DataTableFeatures } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ResourcePermissions, RowActionConfig } from "./create-resource-config";

function renderCustomActionItem<TData>(action: RowActionConfig<TData>, row: TData) {
  if (action.show && !action.show(row)) return null;
  const Icon = action.icon;
  const label = typeof action.label === "function" ? action.label(row) : action.label;
  const className =
    typeof action.className === "function" ? action.className(row) : action.className;

  if (action.to) {
    return (
      <Can key={action.key} permission={action.permission}>
        <DropdownMenuItem asChild className={className}>
          <Link to={action.to(row)}>
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </Link>
        </DropdownMenuItem>
      </Can>
    );
  }

  return (
    <Can key={action.key} permission={action.permission}>
      <DropdownMenuItem className={className} onClick={() => action.onClick?.(row)}>
        <Icon className="h-3.5 w-3.5" />
        <span>{label}</span>
      </DropdownMenuItem>
    </Can>
  );
}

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
    size: 68,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    cell: ({ row }) => {
      const record = row.original;
      return (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {opts.extraRowActions?.(record)}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Actions for ${opts.entityName}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {opts.rowActions?.map((action) => renderCustomActionItem(action, record))}
              {opts.canEdit ? (
                <Can permission={opts.updatePermission}>
                  <DropdownMenuItem onClick={() => opts.onEdit(record)}>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </DropdownMenuItem>
                </Can>
              ) : null}
              {opts.canEdit && opts.canDelete ? <DropdownMenuSeparator /> : null}
              {opts.canDelete ? (
                <Can permission={opts.deletePermission}>
                  <DropdownMenuItem variant="destructive" onClick={() => opts.onDelete(record)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </Can>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  }) as TableOptions<DataTableFeatures, TData>["columns"][number];
}
