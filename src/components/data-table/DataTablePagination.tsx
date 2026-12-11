import { memo } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import type { RowData } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/constants";
import type { DataTableInstance } from "./table-features";

export interface DataTablePaginationProps<TData extends RowData> {
  table: DataTableInstance<TData>;
  pageSizeOptions?: readonly number[];
  totalCount?: number;
  isCursorMode?: boolean;
}

function DataTablePaginationInner<TData extends RowData>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  totalCount,
  isCursorMode = false,
}: DataTablePaginationProps<TData>) {
  return (
    <table.Subscribe source={table.atoms.pagination}>
      {(pagination) => {
        const pageIndex = pagination?.pageIndex ?? 0;
        const pageSize = pagination?.pageSize ?? DEFAULT_PAGE_SIZE;
        const total = totalCount ?? table.getRowCount();
        const pageCount = Math.max(1, table.getPageCount());
        const startRow = total === 0 ? 0 : pageIndex * pageSize + 1;
        const endRow = Math.min(total, (pageIndex + 1) * pageSize);

        return (
          <div className="flex h-9 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-background px-3 text-[11px] text-muted-foreground">
            <span className="tabular-nums">
              {isCursorMode ? (
                <>
                  Page <strong className="font-medium text-foreground">{pageIndex + 1}</strong>
                </>
              ) : (
                <>
                  Showing <strong className="font-medium text-foreground">{startRow}</strong>–
                  <strong className="font-medium text-foreground">{endRow}</strong> of{" "}
                  <strong className="font-medium text-foreground">{total}</strong>
                </>
              )}
            </span>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline">Rows</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => table.setPageSize(Number(value))}
                >
                  <SelectTrigger size="sm" className="h-6.5 w-[64px] text-[11px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {pageSizeOptions.map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!isCursorMode ? (
                <span className="min-w-[80px] text-center tabular-nums">
                  Page <strong className="font-medium text-foreground">{pageIndex + 1}</strong> /{" "}
                  <strong className="font-medium text-foreground">{pageCount}</strong>
                </span>
              ) : null}

              <div className="flex items-center gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="First page"
                  onClick={() => table.firstPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <ChevronsLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Previous page"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Next page"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
                {!isCursorMode ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Last page"
                    onClick={() => table.lastPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    <ChevronsRight className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        );
      }}
    </table.Subscribe>
  );
}

export const DataTablePagination = memo(
  DataTablePaginationInner,
) as typeof DataTablePaginationInner;
