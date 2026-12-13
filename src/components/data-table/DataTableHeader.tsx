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
    <thead className="sticky top-0 z-20 grid bg-card">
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
                aria-sort={
                  sortDir === "asc" ? "ascending" : sortDir === "desc" ? "descending" : undefined
                }
                style={getColumnCellStyle(header.column, true)}
                className={`group flex h-10 select-none items-center justify-between px-3 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground ${
                  isPinned ? "bg-card shadow-[1px_0_0_0_var(--border)]" : ""
                }`}
              >
                {header.isPlaceholder ? null : (
                  <div className="flex min-w-0 flex-1 items-center">
                    {canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="flex min-w-0 items-center gap-1.5 rounded-sm text-left hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span className="truncate">
                          <table.FlexRender header={header} />
                        </span>
                        <span className="shrink-0 text-muted-foreground/60">
                          {sortDir === "asc" ? (
                            <ArrowUp className="h-3 w-3 text-foreground" />
                          ) : sortDir === "desc" ? (
                            <ArrowDown className="h-3 w-3 text-foreground" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" />
                          )}
                        </span>
                      </button>
                    ) : (
                      <span className="truncate">
                        <table.FlexRender header={header} />
                      </span>
                    )}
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
