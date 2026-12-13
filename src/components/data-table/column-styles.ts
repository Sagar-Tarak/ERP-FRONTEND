import type { CSSProperties } from "react";
import type { Column, RowData } from "@tanstack/react-table";
import type { DataTableFeatures } from "./table-features";

const FIXED_COLUMN_IDS = new Set(["__select__", "__actions__"]);

export function getColumnCellStyle<TData extends RowData>(
  column: Column<DataTableFeatures, TData, unknown>,
  isHeader = false,
): CSSProperties {
  const isPinned = column.getIsPinned();
  const size = column.getSize();
  const isFixed =
    FIXED_COLUMN_IDS.has(column.id) ||
    (column.columnDef.meta as { compactFixed?: boolean } | undefined)?.compactFixed === true;

  return {
    width: size,
    minWidth: size,
    flex: isFixed ? `0 0 ${size}px` : `1 0 ${size}px`,
    position: isPinned ? "sticky" : isHeader ? "relative" : undefined,
    left: isPinned === "start" ? `${column.getStart("start")}px` : undefined,
    right: isPinned === "end" ? `${column.getAfter("end")}px` : undefined,
    zIndex: isPinned ? (isHeader ? 20 : 10) : isHeader ? 10 : undefined,
  };
}
