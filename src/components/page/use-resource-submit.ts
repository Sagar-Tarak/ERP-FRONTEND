import { useCallback } from "react";
import type { RowData } from "@tanstack/react-table";
import type { ResourceMutationsResult } from "./resource-types";

export function useResourceSubmit<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>({
  editingRecord,
  mutations,
}: {
  editingRecord: TData | null;
  mutations: ResourceMutationsResult<TData, TFormValues>;
}) {
  const update = mutations.resolvedUpdate;
  const create = mutations.resolvedCreate;
  return useCallback(
    async (values: TFormValues) => {
      if (editingRecord && update) return update(editingRecord, values);
      return create?.(values);
    },
    [create, editingRecord, update],
  );
}
