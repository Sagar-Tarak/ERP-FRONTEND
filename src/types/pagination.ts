export type PaginationMode = "client" | "offset" | "cursor";

export interface TableQueryParams {
  page: number;
  limit: number;
  cursor?: string | null;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

export interface TablePageResult<T> {
  items: T[];
  total?: number;
  pageCount?: number;
  nextCursor?: string | null;
  hasNextPage?: boolean;
}
