import { memo, useEffect, useState, type ReactNode } from "react";
import { Columns3, Download, RefreshCw, Rows3, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { DEBOUNCE_DELAY_MS } from "@/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { exportTableToCsv } from "./export-csv";
import type { DataTableInstance } from "./table-features";
import type { RowData } from "@tanstack/react-table";

export type TableDensity = "compact" | "comfortable";

export interface DataTableToolbarProps<TData extends RowData> {
  table: DataTableInstance<TData>;
  title?: ReactNode;
  enableGlobalFilter?: boolean;
  searchPlaceholder?: string;
  enableColumnVisibility?: boolean;
  enableExport?: boolean;
  exportFilename?: string;
  density?: TableDensity;
  onToggleDensity?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  renderBulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode;
}

function DataTableToolbarInner<TData extends RowData>({
  table,
  title,
  enableGlobalFilter = true,
  searchPlaceholder = "Search...",
  enableColumnVisibility = true,
  enableExport = false,
  exportFilename = "export",
  density = "compact",
  onToggleDensity,
  onRefresh,
  isRefreshing = false,
  toolbarLeft,
  toolbarRight,
  renderBulkActions,
}: DataTableToolbarProps<TData>) {
  const [searchInput, setSearchInput] = useState(
    () => (table.atoms.globalFilter.get() as string | undefined) ?? "",
  );
  const debouncedSearch = useDebounce(searchInput, DEBOUNCE_DELAY_MS);

  useEffect(() => {
    const current = (table.atoms.globalFilter.get() as string | undefined) ?? "";
    if (debouncedSearch !== current) {
      table.setGlobalFilter(debouncedSearch);
    }
  }, [debouncedSearch, table]);

  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide());

  return (
    <div className="flex flex-col gap-1.5 border-b border-border/60 bg-background px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {title ? <div className="text-xs font-semibold text-foreground">{title}</div> : null}

          {enableGlobalFilter ? (
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted-foreground/75" />
              <Input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-7.5 w-48 border-transparent bg-muted/50 pl-8 pr-7 text-xs shadow-none focus-visible:border-input focus-visible:bg-background sm:w-56"
              />
              {searchInput ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    table.setGlobalFilter("");
                  }}
                  className="absolute right-2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          ) : null}

          {toolbarLeft}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {toolbarRight}

          {enableExport ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => exportTableToCsv(table, exportFilename)}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Download className="h-3 w-3" />
              Export
            </Button>
          ) : null}

          {onToggleDensity ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onToggleDensity}
              title={`Row density: ${density}`}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Rows3 className="h-3 w-3" />
              <span className="hidden capitalize sm:inline">{density}</span>
            </Button>
          ) : null}

          {onRefresh ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
              Refresh
            </Button>
          ) : null}

          {enableColumnVisibility && hideableColumns.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Columns3 className="h-3 w-3" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <div className="flex items-center justify-between px-2 py-1">
                  <DropdownMenuLabel className="p-0 text-[11px] font-medium text-muted-foreground">
                    Visible columns
                  </DropdownMenuLabel>
                  <button
                    type="button"
                    onClick={() => table.resetColumnVisibility()}
                    className="cursor-pointer text-[11px] font-medium text-primary hover:underline"
                  >
                    Reset
                  </button>
                </div>
                <DropdownMenuSeparator />
                <div className="max-h-60 overflow-y-auto">
                  <table.Subscribe source={table.atoms.columnVisibility}>
                    {() =>
                      hideableColumns.map((column) => {
                        const label =
                          typeof column.columnDef.header === "string"
                            ? column.columnDef.header
                            : column.id;
                        return (
                          <DropdownMenuCheckboxItem
                            key={column.id}
                            checked={column.getIsVisible()}
                            onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                            onSelect={(e) => e.preventDefault()}
                          >
                            <span className="truncate">{label}</span>
                          </DropdownMenuCheckboxItem>
                        );
                      })
                    }
                  </table.Subscribe>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {renderBulkActions ? (
        <table.Subscribe source={table.atoms.rowSelection}>
          {(rowSelection) => {
            const selectedCount = Object.keys(rowSelection ?? {}).length;
            if (selectedCount === 0) return null;
            const selectedRows = table.getSelectedRowModel().flatRows.map((r) => r.original);
            const clearSelection = () => table.resetRowSelection();

            return (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-primary/5 px-3 py-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{selectedCount} selected</span>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="cursor-pointer text-muted-foreground underline hover:text-foreground"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {renderBulkActions(selectedRows, clearSelection)}
                </div>
              </div>
            );
          }}
        </table.Subscribe>
      ) : null}
    </div>
  );
}

export const DataTableToolbar = memo(DataTableToolbarInner) as typeof DataTableToolbarInner;
