import { useCallback, useMemo, useState } from "react";
import type { RowData } from "@tanstack/react-table";
import { useConfirm } from "@/components/common";
import { useNotify } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import type { ResourceFormConfig } from "./create-resource-config";

export function useResourcePageState<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>({
  entityName,
  form,
  resolvedDelete,
}: {
  entityName: string;
  form?: ResourceFormConfig<TFormValues, TData>;
  resolvedDelete?: (row: TData) => Promise<unknown>;
}) {
  const notify = useNotify();
  const confirm = useConfirm();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TData | null>(null);
  const openCreate = useCallback(() => {
    setEditingRecord(null);
    setFormOpen(true);
  }, []);
  const openEdit = useCallback((record: TData) => {
    setEditingRecord(record);
    setFormOpen(true);
  }, []);
  const closeForm = useCallback((open: boolean) => {
    setFormOpen(open);
    if (!open) setEditingRecord(null);
  }, []);
  const handleDelete = useCallback(
    (record: TData) => {
      if (!resolvedDelete) return;
      void confirm({
        title: `Delete ${entityName}?`,
        description: "This action cannot be undone.",
        confirmText: "Delete",
        variant: "destructive",
        onConfirm: async () => {
          try {
            await resolvedDelete(record);
            notify.success(`${entityName} deleted`);
          } catch (error) {
            notify.error(getApiErrorMessage(error));
          }
        },
      });
    },
    [confirm, entityName, notify, resolvedDelete],
  );
  const initialValues = useMemo(() => {
    if (!editingRecord) return undefined;
    return form?.mapRecordToForm
      ? form.mapRecordToForm(editingRecord)
      : (editingRecord as unknown as Partial<TFormValues>);
  }, [editingRecord, form]);
  return { formOpen, editingRecord, initialValues, openCreate, openEdit, closeForm, handleDelete };
}
