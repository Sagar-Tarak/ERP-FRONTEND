import type { RowData } from "@tanstack/react-table";
import type { ReactNode } from "react";
import type { DataTableInstance } from "./table-features";

export function DataTableBulkActions<TData extends RowData>({
  table,
  render,
}: {
  table: DataTableInstance<TData>;
  render?: (rows: TData[], clear: () => void) => ReactNode;
}) {
  if (!render) return null;
  return (
    <table.Subscribe source={table.atoms.rowSelection}>
      {(selection) => {
        const count = Object.keys(selection ?? {}).length;
        if (!count) return null;
        const clear = () => table.resetRowSelection();
        const rows = table.getSelectedRowModel().flatRows.map((row) => row.original);
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-primary/5 px-3 py-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">{count} selected</span>
              <button
                type="button"
                onClick={clear}
                className="text-muted-foreground underline hover:text-foreground"
              >
                Clear
              </button>
            </div>
            <div className="flex items-center gap-2">{render(rows, clear)}</div>
          </div>
        );
      }}
    </table.Subscribe>
  );
}
