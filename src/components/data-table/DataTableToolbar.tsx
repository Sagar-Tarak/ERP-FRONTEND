import { memo, useEffect, useState, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";
import { DEBOUNCE_DELAY_MS } from "@/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { DataTableBulkActions } from "./DataTableBulkActions";
import { DataTableSearch } from "./DataTableSearch";
import { DataTableViewControls } from "./DataTableViewControls";
import type { DataTableInstance } from "./table-features";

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
    if (debouncedSearch !== current) table.setGlobalFilter(debouncedSearch);
  }, [debouncedSearch, table]);
  return (
    <div className="flex flex-col gap-1.5 border-b border-border/60 bg-background px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {title ? <div className="text-xs font-semibold text-foreground">{title}</div> : null}
          {enableGlobalFilter ? (
            <DataTableSearch
              value={searchInput}
              placeholder={searchPlaceholder}
              onChange={setSearchInput}
              onClear={() => {
                setSearchInput("");
                table.setGlobalFilter("");
              }}
            />
          ) : null}
          {toolbarLeft}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {toolbarRight}
          <DataTableViewControls
            table={table}
            enableExport={enableExport}
            exportFilename={exportFilename}
            density={density}
            onToggleDensity={onToggleDensity}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
            enableColumnVisibility={enableColumnVisibility}
          />
        </div>
      </div>
      <DataTableBulkActions table={table} render={renderBulkActions} />
    </div>
  );
}

export const DataTableToolbar = memo(DataTableToolbarInner) as typeof DataTableToolbarInner;
