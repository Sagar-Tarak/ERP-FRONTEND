import { useCallback, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OnChangeFn, PaginationState, SortingState } from "@tanstack/react-table";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { useDebounce } from "@/hooks/use-debounce";
import type { PaginationMode, TablePageResult, TableQueryParams } from "@/types";

export interface UseTableQueryOptions<TData> {
  queryKey: readonly unknown[];
  mode?: PaginationMode;
  queryFn: (params: TableQueryParams) => Promise<TablePageResult<TData> | TData[]>;
  initialPageSize?: number;
  searchDebounceMs?: number;
  filters?: Record<string, unknown>;
  enabled?: boolean;
}

function normalizeResult<TData>(raw: TablePageResult<TData> | TData[]): TablePageResult<TData> {
  if (Array.isArray(raw)) {
    return { items: raw, total: raw.length, hasNextPage: false };
  }
  return raw;
}

function computePageCount(
  mode: PaginationMode,
  pageIndex: number,
  pageSize: number,
  hasNextPage: boolean,
  result?: TablePageResult<unknown>,
) {
  if (mode === "cursor") {
    return hasNextPage ? pageIndex + 2 : pageIndex + 1;
  }
  if (mode === "client") return undefined;
  if (result?.pageCount !== undefined) return result.pageCount;
  if (result?.total !== undefined) return Math.max(1, Math.ceil(result.total / pageSize));
  return undefined;
}

export function useTableQuery<TData>({
  queryKey,
  mode = "offset",
  queryFn,
  initialPageSize = DEFAULT_PAGE_SIZE,
  searchDebounceMs = 300,
  filters,
  enabled = true,
}: UseTableQueryOptions<TData>) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [cursorStack, setCursorStack] = useState<(string | null)[]>([null]);

  const debouncedSearch = useDebounce(globalFilter, searchDebounceMs);
  const activeCursor = cursorStack[pagination.pageIndex] ?? null;
  const activeSort = sorting[0];

  const queryParams = useMemo<TableQueryParams>(
    () => ({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      cursor: mode === "cursor" ? activeCursor : undefined,
      search: debouncedSearch || undefined,
      sortBy: activeSort?.id,
      sortOrder: activeSort ? (activeSort.desc ? "desc" : "asc") : undefined,
      filters,
    }),
    [
      activeCursor,
      activeSort,
      debouncedSearch,
      filters,
      mode,
      pagination.pageIndex,
      pagination.pageSize,
    ],
  );

  const query = useQuery({
    queryKey: [...queryKey, mode, queryParams],
    queryFn: async () => normalizeResult(await queryFn(queryParams)),
    placeholderData: keepPreviousData,
    enabled,
  });

  const result = query.data;
  const nextCursor = result?.nextCursor ?? null;
  const hasNextPage = result?.hasNextPage ?? Boolean(nextCursor);

  const resetToFirstPage = useCallback(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setCursorStack([null]);
  }, []);

  const handleSortingChange = useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      setSorting(updater);
      resetToFirstPage();
    },
    [resetToFirstPage],
  );

  const handleGlobalFilterChange = useCallback<OnChangeFn<string>>(
    (updater) => {
      setGlobalFilter(updater);
      resetToFirstPage();
    },
    [resetToFirstPage],
  );

  const handlePaginationChange = useCallback<OnChangeFn<PaginationState>>(
    (updater) => {
      setPagination((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        if (next.pageSize !== prev.pageSize) {
          setCursorStack([null]);
          return { pageIndex: 0, pageSize: next.pageSize };
        }
        if (mode === "cursor" && next.pageIndex > prev.pageIndex && nextCursor) {
          setCursorStack((stack) => {
            const copy = [...stack];
            copy[next.pageIndex] = nextCursor;
            return copy;
          });
        }
        return next;
      });
    },
    [mode, nextCursor],
  );

  const isServer = mode !== "client";

  return {
    data: result?.items ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: query.refetch,
    tableProps: {
      manualPagination: isServer,
      manualSorting: isServer,
      manualFiltering: isServer,
      pagination,
      onPaginationChange: handlePaginationChange,
      sorting,
      onSortingChange: handleSortingChange,
      globalFilter,
      onGlobalFilterChange: handleGlobalFilterChange,
      rowCount: mode === "offset" ? result?.total : undefined,
      pageCount: computePageCount(
        mode,
        pagination.pageIndex,
        pagination.pageSize,
        hasNextPage,
        result,
      ),
      isCursorMode: mode === "cursor",
    },
  };
}
