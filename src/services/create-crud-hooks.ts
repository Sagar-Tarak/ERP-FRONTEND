import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { api } from "@/services/api";
import type { ApiEnvelope, TablePageResult, TableQueryParams } from "@/types";

export interface CrudHooksOptions {
  endpoint: string;
  queryKey: readonly unknown[];
  transformCreate?: <TCreate>(payload: TCreate) => unknown;
}

export interface CrudHooks<TItem extends { id: string }, TCreate, TUpdate = Partial<TCreate>> {
  queryKey: readonly unknown[];
  list: () => Promise<TItem[]>;
  listPage: (params: TableQueryParams) => Promise<TablePageResult<TItem>>;
  create: (payload: TCreate) => Promise<TItem>;
  update: (id: string, payload: TUpdate) => Promise<TItem>;
  remove: (id: string) => Promise<void>;
  useList: () => UseQueryResult<TItem[]>;
  useCreate: () => UseMutationResult<TItem, Error, TCreate>;
  useUpdate: () => UseMutationResult<TItem, Error, { id: string; values: TUpdate }>;
  useDelete: () => UseMutationResult<void, Error, string>;
}

function normalizePageEnvelope<TItem>(
  raw: TablePageResult<TItem> | TItem[],
): TablePageResult<TItem> {
  if (Array.isArray(raw)) {
    return { items: raw, total: raw.length, hasNextPage: false };
  }
  return raw;
}

export function createCrudHooks<TItem extends { id: string }, TCreate, TUpdate = Partial<TCreate>>({
  endpoint,
  queryKey,
  transformCreate,
}: CrudHooksOptions): CrudHooks<TItem, TCreate, TUpdate> {
  const list = async (): Promise<TItem[]> => {
    const { data } = await api.get<ApiEnvelope<TItem[]>>(endpoint);
    return data.data;
  };

  const listPage = async (params: TableQueryParams): Promise<TablePageResult<TItem>> => {
    const { filters, ...rest } = params;
    const { data } = await api.get<ApiEnvelope<TablePageResult<TItem> | TItem[]>>(endpoint, {
      params: { ...rest, ...filters },
    });
    if (Array.isArray(data.data) && "meta" in data) {
      const meta = data.meta;
      if (meta && typeof meta === "object" && "total" in meta && typeof meta.total === "number")
        return {
          items: data.data,
          total: meta.total,
          hasNextPage: params.page * params.limit < meta.total,
        };
    }
    return normalizePageEnvelope(data.data);
  };

  const create = async (payload: TCreate): Promise<TItem> => {
    const body = transformCreate ? transformCreate(payload) : payload;
    const { data } = await api.post<ApiEnvelope<TItem>>(endpoint, body);
    return data.data;
  };

  const update = async (id: string, payload: TUpdate): Promise<TItem> => {
    const { data } = await api.put<ApiEnvelope<TItem>>(`${endpoint}/${id}`, payload);
    return data.data;
  };

  const remove = async (id: string): Promise<void> => {
    await api.delete(`${endpoint}/${id}`);
  };

  return {
    queryKey,
    list,
    listPage,
    create,
    update,
    remove,
    useList: () => useQuery({ queryKey, queryFn: list }),
    useCreate: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: create,
        onSuccess: () => void qc.invalidateQueries({ queryKey }),
      });
    },
    useUpdate: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: ({ id, values }: { id: string; values: TUpdate }) => update(id, values),
        onSuccess: () => void qc.invalidateQueries({ queryKey }),
      });
    },
    useDelete: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: remove,
        onSuccess: () => void qc.invalidateQueries({ queryKey }),
      });
    },
  };
}

/**
 * Creates a debounced server search fetcher compatible with `<SelectField fetchOptions={...} />`.
 */
export function createOptionsFetcher<TItem>(
  endpoint: string,
  mapOption: (item: TItem) => { label: string; value: string },
  limit = 25,
) {
  return async (search: string): Promise<{ label: string; value: string }[]> => {
    const { data } = await api.get<ApiEnvelope<TablePageResult<TItem> | TItem[]>>(endpoint, {
      params: { search: search || undefined, limit },
    });
    const items = Array.isArray(data.data) ? data.data : data.data.items;
    return items.map(mapOption);
  };
}
