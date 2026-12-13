import { useMemo } from "react";
import { ResourcePage, createResourceConfig } from "@/components/page";
import { createDataTableColumnHelper } from "@/components/data-table";
import { createCrudHooks, createOptionsFetcher } from "@/services/create-crud-hooks";
import { useAuth } from "@/hooks";
import { useResourceMeta, type ResourceMeta } from "@/features/meta/meta.api";
import { buildFormZodSchema } from "@/features/meta/build-form-schema";
import type { FieldConfig } from "@/components/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/services/api";

type MasterRow = Record<string, unknown> & { id: string };
type MasterValues = Record<string, unknown>;
const column = createDataTableColumnHelper<MasterRow>();

function toField(field: ResourceMeta["fields"][number]): FieldConfig<MasterValues> {
  const common = {
    name: field.name,
    label: field.label,
    required: field.required,
    initialValue: field.initialValue,
  };
  if (field.widget === "textarea") return { ...common, type: "textarea" };
  if (field.widget === "number") return { ...common, type: "quantity" };
  if (field.widget === "decimal") return { ...common, type: "amount" };
  if (field.widget === "date") return { ...common, type: "date" };
  if (field.widget === "switch") return { ...common, type: "switch" };
  if (field.widget === "select" || field.widget === "async-select")
    return {
      ...common,
      type: "select",
      options: field.options,
      fetchOptions: field.lookupEndpoint
        ? createOptionsFetcher<MasterRow>(field.lookupEndpoint, (row) => ({
            value: row.id,
            label: String(row.name ?? row.code ?? row.id),
          }))
        : undefined,
    } as FieldConfig<MasterValues>;
  return { ...common, type: "text" };
}

function makeColumns(meta: ResourceMeta) {
  return column.columns(
    meta.columns.map((definition) =>
      column.accessor(definition.key, {
        header: definition.header,
        cell: ({ row }) =>
          String(
            row.original[definition.key] ??
              definition.accessorFallback?.map((key) => row.original[key]).find(Boolean) ??
              "",
          ),
      }),
    ),
  );
}

export default function MasterPage({ resource }: { resource: string }) {
  const { user } = useAuth();
  const query = useResourceMeta(
    resource,
    user?.companyId,
    (user as { authorityRevision?: number } | null)?.authorityRevision,
  );
  const meta = query.data;
  const config = useMemo(() => {
    if (!meta) return undefined;
    const fields = meta.fields.map(toField);
    return createResourceConfig<MasterRow, MasterValues>({
      title: meta.label,
      entityName: meta.label,
      paginationMode: meta.pagination.mode,
      permissions: {
        create: meta.permissions.create as never,
        update: meta.permissions.update as never,
        delete: meta.noDelete ? undefined : (meta.permissions.delete as never),
      },
      columns: makeColumns(meta),
      form: {
        fields,
        schema: buildFormZodSchema(meta),
        mapRecordToForm: (row) =>
          Object.fromEntries(fields.map((field) => [field.name, row[field.name]])),
      },
    });
  }, [meta]);
  const api = useMemo(() => {
    if (!meta) return undefined;
    const base = createCrudHooks<MasterRow, MasterValues>({
      endpoint: meta.endpoint,
      queryKey: ["masters", resource],
    });
    const clean = (values: MasterValues, update = false) =>
      Object.fromEntries(
        Object.entries(values).filter(
          ([key, value]) =>
            value !== "" &&
            value !== undefined &&
            (!update || meta.fields.find((field) => field.name === key)?.updateable !== false),
        ),
      );
    return {
      ...base,
      create: (values: MasterValues) => base.create(clean(values) as Partial<MasterValues>),
      update: (id: string, values: MasterValues) =>
        base.update(id, clean(values, true) as Partial<MasterValues>),
      remove: meta.noDelete ? undefined : base.remove,
    };
  }, [meta, resource]);
  if (query.isLoading) return <Skeleton className="h-96 w-full" />;
  if (query.error)
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load resource</AlertTitle>
        <AlertDescription>
          {getApiErrorMessage(query.error)}{" "}
          <Button onClick={() => void query.refetch()}>Retry</Button>
        </AlertDescription>
      </Alert>
    );
  if (!config || !api) return null;
  return <ResourcePage<MasterRow, MasterValues> config={config} api={api} />;
}
