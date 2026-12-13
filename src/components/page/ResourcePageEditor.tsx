import type { RowData } from "@tanstack/react-table";
import { BaseForm } from "@/components/form";
import type { ResourceFormConfig } from "./create-resource-config";

export interface ResourcePageEditorProps<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
> {
  form: ResourceFormConfig<TFormValues, TData>;
  entityName: string;
  open: boolean;
  editingRecord: TData | null;
  initialValues?: Partial<TFormValues>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: TFormValues) => Promise<unknown>;
}

export function ResourcePageEditor<
  TData extends RowData,
  TFormValues extends Record<string, unknown>,
>({
  form,
  entityName,
  open,
  editingRecord,
  initialValues,
  onOpenChange,
  onSubmit,
}: ResourcePageEditorProps<TData, TFormValues>) {
  return (
    <BaseForm<TFormValues>
      mode={form.formMode ?? "modal"}
      modalSize={form.modalSize}
      drawerSize={form.drawerSize}
      drawerSide={form.drawerSide}
      title={editingRecord ? `Edit ${entityName}` : `New ${entityName}`}
      description={
        editingRecord
          ? `Update the details for this ${entityName.toLowerCase()}.`
          : `Enter the details for the new ${entityName.toLowerCase()}.`
      }
      open={open}
      onOpenChange={onOpenChange}
      fields={editingRecord ? (form.editFields ?? form.fields) : form.fields}
      schema={editingRecord ? (form.editSchema ?? form.schema) : form.schema}
      initialValues={initialValues}
      successMessage={
        editingRecord ? `${entityName} updated successfully` : `${entityName} created successfully`
      }
      onSubmit={onSubmit}
    />
  );
}
