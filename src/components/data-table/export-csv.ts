import type { RowData } from "@tanstack/react-table";
import type { DataTableInstance } from "./table-features";

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTableToCsv<TData extends RowData>(
  table: DataTableInstance<TData>,
  filename = "export",
) {
  const columns = table
    .getVisibleLeafColumns()
    .filter((col) => col.id !== "__select__" && col.id !== "__actions__");

  if (columns.length === 0) return;

  const headers = columns.map((col) =>
    escapeCsvCell(typeof col.columnDef.header === "string" ? col.columnDef.header : col.id),
  );

  const rows = table.getRowModel().rows.map((row) =>
    columns
      .map((col) => {
        const val = row.getValue(col.id);
        return escapeCsvCell(typeof val === "boolean" ? (val ? "Yes" : "No") : val);
      })
      .join(","),
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
