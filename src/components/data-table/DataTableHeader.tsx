import { memo } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { RowData } from "@tanstack/react-table";
import { getColumnCellStyle } from "./column-styles";
import type { DataTableInstance } from "./table-features";

export interface DataTableHeaderProps<TData extends RowData> {
  table: DataTableInstance<TData>;
  enableColumnResizing?: boolean;
}

function DataTableHeaderInner<TData extends RowData>({
  table,
  enableColumnResizing = true,
}: DataTableHeaderProps<TData>) {
  return (
    <thead className="sticky top-0 z-20 grid bg-muted/35 backdrop-blur-md">
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id} className="flex w-full border-b border-border/60">
          {headerGroup.headers.map((header) => {
            const canSort = header.column.getCanSort();
            const sortDir = header.column.getIsSorted();
            const isPinned = header.column.getIsPinned();

            return (
              <th
                key={header.id}
                colSpan={header.colSpan}
                style={getColumnCellStyle(header.column, true)}
                className={`group flex h-8.5 select-none items-center justify-between px-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/85 ${
                  isPinned ? "bg-muted/95 shadow-[1px_0_0_0_var(--border)]" : ""
                }`}
              >
                {header.isPlaceholder ? null : (
                  <div
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                    className={`flex min-w-0 flex-1 items-center gap-1.5 ${
                      canSort ? "cursor-pointer hover:text-foreground" : ""
                    }`}
                  >
                    <span className="truncate">
                      <table.FlexRender header={header} />
                    </span>
                    {canSort ? (
                      <span className="shrink-0 text-muted-foreground/60">
                        {sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3 text-foreground" />
                        ) : sortDir === "desc" ? (
                          <ArrowDown className="h-3 w-3 text-foreground" />
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                        )}
                      </span>
                    ) : null}
                  </div>
                )}

                {enableColumnResizing && header.column.getCanResize() ? (
                  <div
                    onMouseDown={header.getResizeHandler()}
                    onTouchStart={header.getResizeHandler()}
                    onDoubleClick={() => header.column.resetSize()}
                    title="Drag to resize, double-click to reset"
                    className={`absolute right-0 top-2 bottom-2 w-0.5 cursor-col-resize touch-none select-none rounded-full transition-opacity ${
                      header.column.getIsResizing()
                        ? "bg-primary opacity-100"
                        : "bg-border opacity-0 group-hover:opacity-100"
                    }`}
                  />
                ) : null}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}

export const DataTableHeader = memo(DataTableHeaderInner) as typeof DataTableHeaderInner;
