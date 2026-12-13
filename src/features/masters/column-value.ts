type ColumnAccessor = {
  key: string;
  displayPath?: string;
  accessorFallback?: string[];
};

export function getColumnValue(row: Record<string, unknown>, column: ColumnAccessor): unknown {
  if (column.displayPath) {
    return column.displayPath.split(".").reduce<unknown>((value, key) => {
      if (value === null || typeof value !== "object" || !Object.hasOwn(value, key))
        return undefined;
      return (value as Record<string, unknown>)[key];
    }, row);
  }
  return (
    row[column.key] ??
    column.accessorFallback
      ?.map((key) => row[key])
      .find((value) => value !== null && value !== undefined && value !== "")
  );
}
