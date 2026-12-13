import { useMutation } from "@tanstack/react-query";
import type { RowData } from "@tanstack/react-table";
import type { ResourceApi } from "./resource-types";

const missing = (name: string) => Promise.reject(new Error(`Missing ${name}`));

export function useResourceCrudMutations<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>(
  api: ResourceApi<TData, TFormValues> | undefined,
  invalidate: () => void,
  getRowId: (row: TData, index: number) => string,
) {
  const create = useMutation({
    mutationFn: (values: TFormValues) => (api?.create ? api.create(values) : missing("api.create")),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, values }: { id: string; values: Partial<TFormValues> }) =>
      api?.update ? api.update(id, values) : missing("api.update"),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => (api?.remove ? api.remove(id) : missing("api.remove")),
    onSuccess: invalidate,
  });
  return {
    create: api?.create ? create.mutateAsync : undefined,
    update: api?.update
      ? (row: TData, values: TFormValues) => update.mutateAsync({ id: getRowId(row, 0), values })
      : undefined,
    remove: api?.remove ? (row: TData) => remove.mutateAsync(getRowId(row, 0)) : undefined,
  };
}
