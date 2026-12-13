import { Fragment, memo, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { Row, RowData } from "@tanstack/react-table";
import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getColumnCellStyle } from "./column-styles";
import type { DataTableFeatures, DataTableInstance } from "./table-features";

interface DataTableRowProps<TData extends RowData> {
  table: DataTableInstance<TData>;
  row: Row<DataTableFeatures, TData>;
  style?: CSSProperties;
  dataIndex?: number;
  measureRef?: (node: Element | null) => void;
  onRowClick?: (row: TData) => void;
  onRowDoubleClick?: (row: TData) => void;
  customClassName?: string;
}

function DataTableRowInner<TData extends RowData>({
  table,
  row,
  style,
  dataIndex,
  measureRef,
  onRowClick,
  onRowDoubleClick,
  customClassName = "",
}: DataTableRowProps<TData>) {
  const isSelected = row.getIsSelected();

  return (
    <tr
      data-index={dataIndex}
      ref={measureRef}
      onClick={onRowClick ? () => onRowClick(row.original) : undefined}
      onDoubleClick={onRowDoubleClick ? () => onRowDoubleClick(row.original) : undefined}
      style={style}
      className={`flex w-full items-center border-b border-border/60 bg-card transition-colors hover:bg-muted/50 ${
        onRowClick || onRowDoubleClick ? "cursor-pointer" : ""
      } ${isSelected ? "bg-primary/5" : ""} ${customClassName}`}
    >
      {row.getVisibleCells().map((cell) => {
        const isPinned = cell.column.getIsPinned();
        return (
          <td
            key={cell.id}
            style={getColumnCellStyle(cell.column)}
            className={`flex items-center overflow-hidden px-3 py-1.5 text-[13px] text-foreground/90 tabular-nums ${
              isPinned ? "bg-background shadow-[1px_0_0_0_var(--border)]" : ""
            }`}
          >
            <span className="truncate">
              <table.FlexRender cell={cell} />
            </span>
          </td>
        );
      })}
    </tr>
  );
}

const DataTableRow = memo(DataTableRowInner) as typeof DataTableRowInner;

export interface DataTableBodyProps<TData extends RowData> {
  table: DataTableInstance<TData>;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  virtualized?: boolean;
  estimateRowHeight?: number;
  overscan?: number;
  dynamicRowHeight?: boolean;
  isLoading?: boolean;
  skeletonRowCount?: number;
  error?: Error | string | null;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  onRowDoubleClick?: (row: TData) => void;
  getRowClassName?: (row: TData) => string | undefined;
  renderSubComponent?: (row: Row<DataTableFeatures, TData>) => ReactNode;
}

function DataTableErrorState({ error, onRetry }: { error: Error | string; onRetry?: () => void }) {
  const message = typeof error === "string" ? error : error.message;
  return (
    <tbody className="grid flex-1">
      <tr className="flex min-h-[260px] flex-col items-center justify-center gap-2 py-12 text-center">
        <td className="flex flex-col items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-5 w-5 text-destructive" />
          </div>
          <p className="text-sm font-medium text-foreground">Failed to load data</p>
          <p className="max-w-md text-xs text-muted-foreground">{message}</p>
          {onRetry ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
        </td>
      </tr>
    </tbody>
  );
}

function DataTableSkeletonBody<TData extends RowData>({
  skeletonRowCount,
  estimateRowHeight,
  visibleColumns,
}: {
  skeletonRowCount: number;
  estimateRowHeight: number;
  visibleColumns: ReturnType<DataTableInstance<TData>["getVisibleLeafColumns"]>;
}) {
  const widths = ["w-3/4", "w-1/2", "w-5/6", "w-2/3"];
  return (
    <tbody className="grid">
      {Array.from({ length: skeletonRowCount }).map((_, rowIdx) => (
        <tr
          key={rowIdx}
          style={{ height: estimateRowHeight }}
          className="flex w-full items-center border-b border-border/50"
        >
          {visibleColumns.map((col, colIdx) => (
            <td
              key={col.id}
              style={getColumnCellStyle(col)}
              className="flex items-center px-3 py-1.5"
            >
              <div
                className={`animate-shimmer h-3.5 rounded-md ${
                  widths[(rowIdx + colIdx) % widths.length]
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export function DataTableBody<TData extends RowData>({
  table,
  scrollContainerRef,
  virtualized = true,
  estimateRowHeight = 38,
  overscan = 8,
  dynamicRowHeight = false,
  isLoading = false,
  skeletonRowCount = 8,
  error = null,
  onRetry,
  emptyState,
  onRowClick,
  onRowDoubleClick,
  getRowClassName,
  renderSubComponent,
}: DataTableBodyProps<TData>) {
  "use no memo";
  const rows = table.getRowModel().rows;
  const visibleColumns = table.getVisibleLeafColumns();

  const virtualizer = useVirtualizer({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => estimateRowHeight,
    getItemKey: (index) => rows[index]?.id ?? index,
    overscan,
    enabled: virtualized && !isLoading && !error && rows.length > 0,
  });

  if (error) {
    return <DataTableErrorState error={error} onRetry={onRetry} />;
  }

  if (isLoading) {
    return (
      <DataTableSkeletonBody
        skeletonRowCount={skeletonRowCount}
        estimateRowHeight={estimateRowHeight}
        visibleColumns={visibleColumns}
      />
    );
  }

  if (rows.length === 0) {
    return (
      <tbody className="grid flex-1">
        <tr className="flex min-h-[200px] flex-col items-center justify-center py-8 text-center">
          <td className="flex flex-col items-center gap-1.5">
            {emptyState ?? (
              <>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted/60">
                  <Inbox className="h-4 w-4 text-muted-foreground/75" />
                </div>
                <p className="text-xs font-medium text-foreground">No records found</p>
                <p className="text-[11px] text-muted-foreground">
                  Try adjusting your search or create a new record.
                </p>
              </>
            )}
          </td>
        </tr>
      </tbody>
    );
  }

  // Render rows while the virtualizer has no measured viewport.
  if (!virtualized || virtualizer.getVirtualItems().length === 0) {
    return (
      <tbody className="grid">
        {rows.map((row) => (
          <Fragment key={row.id}>
            <DataTableRow
              table={table}
              row={row}
              style={{ minHeight: estimateRowHeight }}
              onRowClick={onRowClick}
              onRowDoubleClick={onRowDoubleClick}
              customClassName={getRowClassName?.(row.original)}
            />
            {renderSubComponent && row.getIsExpanded() ? (
              <tr className="flex w-full border-b border-border/50 bg-muted/20 px-4 py-3">
                <td className="w-full">{renderSubComponent(row)}</td>
              </tr>
            ) : null}
          </Fragment>
        ))}
      </tbody>
    );
  }

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <tbody
      className="relative grid"
      style={{
        height: `${virtualizer.getTotalSize()}px`,
        contain: "layout style",
      }}
    >
      {virtualItems.map((virtualRow) => {
        const row = rows[virtualRow.index];
        if (!row) return null;

        return (
          <DataTableRow
            key={row.id}
            table={table}
            row={row}
            dataIndex={virtualRow.index}
            measureRef={dynamicRowHeight ? virtualizer.measureElement : undefined}
            onRowClick={onRowClick}
            onRowDoubleClick={onRowDoubleClick}
            customClassName={getRowClassName?.(row.original)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              transform: `translate3d(0, ${virtualRow.start}px, 0)`,
              willChange: "transform",
              height: dynamicRowHeight ? undefined : `${virtualRow.size}px`,
              minHeight: `${estimateRowHeight}px`,
            }}
          />
        );
      })}
    </tbody>
  );
}
