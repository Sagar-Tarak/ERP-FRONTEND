import { useDeferredValue, useRef, useState, type ReactNode } from "react";
import {
  useTable,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ColumnSizingState,
  type ExpandedState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type TableOptions,
  type ColumnVisibilityState,
} from "@tanstack/react-table";
import { dataTableFeatures, type DataTableFeatures } from "./table-features";
import { DataTableToolbar, type TableDensity } from "./DataTableToolbar";
import { DataTableHeader } from "./DataTableHeader";
import { DataTableBody } from "./DataTableBody";
import { DataTablePagination } from "./DataTablePagination";

const EMPTY_DATA: never[] = [];

export interface DataTableProps<TData extends RowData> {
  data: TData[];
  columns: TableOptions<DataTableFeatures, TData>["columns"];
  getRowId?: (originalRow: TData, index: number) => string;

  // Layout & Virtualization
  title?: ReactNode;
  maxHeight?: number | string;
  virtualized?: boolean;
  estimateRowHeight?: number;
  overscan?: number;
  dynamicRowHeight?: boolean;
  className?: string;

  // Toolbar & Features
  enableToolbar?: boolean;
  enableGlobalFilter?: boolean;
  searchPlaceholder?: string;
  enableColumnVisibility?: boolean;
  enableExport?: boolean;
  exportFilename?: string;
  enableDensityToggle?: boolean;
  enableColumnResizing?: boolean;
  enableSorting?: boolean;
  enableMultiSort?: boolean;
  enableRowSelection?: boolean | ((row: Row<DataTableFeatures, TData>) => boolean);
  enablePagination?: boolean;
  pageSizeOptions?: number[];
  initialPageSize?: number;

  // Server-side / Controlled support
  manualPagination?: boolean;
  manualSorting?: boolean;
  manualFiltering?: boolean;
  rowCount?: number;
  pageCount?: number;
  isCursorMode?: boolean;

  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  globalFilter?: string;
  onGlobalFilterChange?: OnChangeFn<string>;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  columnVisibility?: ColumnVisibilityState;
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>;
  columnSizing?: ColumnSizingState;
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>;
  columnPinning?: ColumnPinningState;
  onColumnPinningChange?: OnChangeFn<ColumnPinningState>;
  expanded?: ExpandedState;
  onExpandedChange?: OnChangeFn<ExpandedState>;

  // States & Callbacks
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  error?: Error | string | null;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  onRowDoubleClick?: (row: TData) => void;
  getRowClassName?: (row: TData) => string | undefined;
  renderSubComponent?: (row: Row<DataTableFeatures, TData>) => ReactNode;
  getRowCanExpand?: (row: Row<DataTableFeatures, TData>) => boolean;
  toolbarLeft?: ReactNode;
  toolbarRight?: ReactNode;
  renderBulkActions?: (selectedRows: TData[], clearSelection: () => void) => ReactNode;
}

const CONTROLLED_STATE_KEYS = [
  "sorting",
  "columnFilters",
  "globalFilter",
  "pagination",
  "rowSelection",
  "columnVisibility",
  "columnSizing",
  "columnPinning",
  "expanded",
] as const;

function buildControlledState<TData extends RowData>(
  props: Pick<DataTableProps<TData>, (typeof CONTROLLED_STATE_KEYS)[number]>,
) {
  const state: Record<string, unknown> = {};
  for (const key of CONTROLLED_STATE_KEYS) {
    if (props[key] !== undefined) {
      state[key] = props[key];
    }
  }
  return state;
}

export function DataTable<TData extends RowData>({
  data,
  columns,
  getRowId,
  title,
  maxHeight = "calc(100vh - 220px)",
  virtualized = true,
  estimateRowHeight = 42,
  overscan = 8,
  dynamicRowHeight = false,
  className = "",
  enableToolbar = true,
  enableGlobalFilter = true,
  searchPlaceholder = "Search...",
  enableColumnVisibility = true,
  enableExport = false,
  exportFilename = "export",
  enableDensityToggle = true,
  enableColumnResizing = true,
  enableSorting = true,
  enableMultiSort = false,
  enableRowSelection = false,
  enablePagination = true,
  pageSizeOptions,
  initialPageSize = 50,
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  rowCount,
  pageCount,
  isCursorMode = false,
  sorting,
  onSortingChange,
  columnFilters,
  onColumnFiltersChange,
  globalFilter,
  onGlobalFilterChange,
  pagination,
  onPaginationChange,
  rowSelection,
  onRowSelectionChange,
  columnVisibility,
  onColumnVisibilityChange,
  columnSizing,
  onColumnSizingChange,
  columnPinning,
  onColumnPinningChange,
  expanded,
  onExpandedChange,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  error = null,
  onRetry,
  emptyState,
  onRowClick,
  onRowDoubleClick,
  getRowClassName,
  renderSubComponent,
  getRowCanExpand,
  toolbarLeft,
  toolbarRight,
  renderBulkActions,
}: DataTableProps<TData>) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [density, setDensity] = useState<TableDensity>("compact");
  const stableData = useDeferredValue(data ?? EMPTY_DATA);
  const resolvedRowHeight =
    density === "comfortable" ? Math.max(estimateRowHeight, 48) : estimateRowHeight;

  const controlledState = buildControlledState({
    sorting,
    columnFilters,
    globalFilter,
    pagination,
    rowSelection,
    columnVisibility,
    columnSizing,
    columnPinning,
    expanded,
  });

  const table = useTable({
    features: dataTableFeatures,
    data: stableData,
    columns,
    getRowId,
    enableSorting,
    enableMultiSort,
    enableColumnResizing,
    columnResizeMode: "onChange",
    enableRowSelection,
    manualPagination,
    manualSorting,
    manualFiltering,
    rowCount,
    pageCount,
    getRowCanExpand,
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: enablePagination ? initialPageSize : Number.MAX_SAFE_INTEGER,
      },
    },
    state: controlledState,
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onPaginationChange,
    onRowSelectionChange,
    onColumnVisibilityChange,
    onColumnSizingChange,
    onColumnPinningChange,
    onExpandedChange,
  });

  const totalTableWidth = table.getTotalSize();

  return (
    <div
      className={`flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground ${className}`}
    >
      {enableToolbar ? (
        <DataTableToolbar
          table={table}
          title={title}
          enableGlobalFilter={enableGlobalFilter}
          searchPlaceholder={searchPlaceholder}
          enableColumnVisibility={enableColumnVisibility}
          enableExport={enableExport}
          exportFilename={exportFilename}
          density={density}
          onToggleDensity={
            enableDensityToggle
              ? () => setDensity((d) => (d === "compact" ? "comfortable" : "compact"))
              : undefined
          }
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
          toolbarLeft={toolbarLeft}
          toolbarRight={toolbarRight}
          renderBulkActions={renderBulkActions}
        />
      ) : null}

      <div className="relative h-0.5 w-full overflow-hidden bg-transparent">
        {isRefreshing && !isLoading ? (
          <div className="animate-progress-bar h-full w-1/3 rounded-full bg-primary" />
        ) : null}
      </div>

      <div
        ref={scrollContainerRef}
        style={{ maxHeight }}
        className="relative flex w-full flex-1 flex-col overflow-auto"
      >
        <table
          style={{ minWidth: totalTableWidth }}
          className="grid w-full border-collapse text-left"
        >
          <DataTableHeader table={table} enableColumnResizing={enableColumnResizing} />
          <DataTableBody
            table={table}
            scrollContainerRef={scrollContainerRef}
            virtualized={virtualized && !renderSubComponent}
            estimateRowHeight={resolvedRowHeight}
            overscan={overscan}
            dynamicRowHeight={dynamicRowHeight}
            isLoading={isLoading}
            error={error}
            onRetry={onRetry}
            emptyState={emptyState}
            onRowClick={onRowClick}
            onRowDoubleClick={onRowDoubleClick}
            getRowClassName={getRowClassName}
            renderSubComponent={renderSubComponent}
          />
        </table>
      </div>

      {enablePagination ? (
        <DataTablePagination
          table={table}
          pageSizeOptions={pageSizeOptions}
          totalCount={rowCount}
          isCursorMode={isCursorMode}
        />
      ) : null}
    </div>
  );
}
