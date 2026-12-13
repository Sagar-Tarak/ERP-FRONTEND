import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface LineItemColumn<TItem> {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "right";
  render: (item: TItem, index: number, update: (patch: Partial<TItem>) => void) => ReactNode;
}

export interface LineItemsEditorProps<TItem> {
  title?: string;
  items: TItem[];
  columns: LineItemColumn<TItem>[];
  onChange: (nextItems: TItem[]) => void;
  createEmptyItem: () => TItem;
  readOnly?: boolean;
  addLabel?: string;
  footer?: ReactNode;
}

export function LineItemsEditor<TItem>({
  title = "Line Items",
  items,
  columns,
  onChange,
  createEmptyItem,
  readOnly = false,
  addLabel = "Add Row",
  footer,
}: LineItemsEditorProps<TItem>) {
  const updateRow = (index: number, patch: Partial<TItem>) => {
    onChange(items.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  };

  const removeRow = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2 rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {!readOnly ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([...items, createEmptyItem()])}
          >
            <Plus className="h-3.5 w-3.5" />
            {addLabel}
          </Button>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs font-medium text-muted-foreground">
              <th className="w-10 px-3 py-2">#</th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={col.align === "right" ? "px-3 py-2 text-right" : "px-3 py-2"}
                >
                  {col.header}
                </th>
              ))}
              {!readOnly ? <th className="w-12 px-3 py-2" /> : null}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (readOnly ? 1 : 2)}
                  className="px-4 py-6 text-center text-xs text-muted-foreground"
                >
                  No line items added yet.
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={index} className="border-b last:border-b-0">
                  <td className="px-3 py-2 text-xs text-muted-foreground">{index + 1}</td>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={
                        col.align === "right"
                          ? "px-3 py-2 text-right align-top"
                          : "px-3 py-2 align-top"
                      }
                    >
                      {col.render(item, index, (patch) => updateRow(index, patch))}
                    </td>
                  ))}
                  {!readOnly ? (
                    <td className="px-3 py-2 align-top">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remove row"
                        disabled={items.length <= 1}
                        onClick={() => removeRow(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {footer ? <div className="border-t bg-muted/20 px-4 py-2.5">{footer}</div> : null}
    </div>
  );
}
