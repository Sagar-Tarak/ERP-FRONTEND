import { Columns3, Download, RefreshCw, Rows3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RowData } from "@tanstack/react-table";
import { exportTableToCsv } from "./export-csv";
import type { DataTableInstance } from "./table-features";
import type { TableDensity } from "./DataTableToolbar";

export function DataTableViewControls<TData extends RowData>({
  table,
  enableExport,
  exportFilename,
  density,
  onToggleDensity,
  onRefresh,
  isRefreshing,
  enableColumnVisibility,
}: {
  table: DataTableInstance<TData>;
  enableExport: boolean;
  exportFilename: string;
  density: TableDensity;
  onToggleDensity?: () => void;
  onRefresh?: () => void;
  isRefreshing: boolean;
  enableColumnVisibility: boolean;
}) {
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide());
  return (
    <div className="flex flex-wrap items-center gap-1.5">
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
      {enableColumnVisibility && columns.length ? (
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
                className="text-[11px] font-medium text-primary hover:underline"
              >
                Reset
              </button>
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-60 overflow-y-auto">
              <table.Subscribe source={table.atoms.columnVisibility}>
                {() =>
                  columns.map((column) => {
                    const label =
                      typeof column.columnDef.header === "string"
                        ? column.columnDef.header
                        : column.id;
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                        onSelect={(event) => event.preventDefault()}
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
  );
}
