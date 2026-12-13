import { useMemo } from "react";
import { ResourcePage, createResourceConfig } from "@/components/page";
import { createDataTableColumnHelper } from "@/components/data-table";
import { createCrudHooks, createOptionsFetcher } from "@/services/create-crud-hooks";
import { useAuth } from "@/hooks";
import { useResourceMeta, type ResourceMeta } from "@/features/meta/meta.api";
import { buildFormZodSchema } from "@/features/meta/build-form-schema";
import { COMPONENT_ALLOWLIST } from "@/features/meta/component-allowlist";
import { editableFields, resourceCapabilities } from "@/features/meta/resource-capabilities";
import type { FieldConfig } from "@/components/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/services/api";
import { getColumnValue } from "./column-value";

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
  const type = COMPONENT_ALLOWLIST[field.widget];
  if (field.widget === "select" || field.widget === "async-select")
    return {
      ...common,
      type: "select",
      options: field.options,
      cacheKey: field.lookupEndpoint,
      fetchOptions: field.lookupEndpoint
        ? createOptionsFetcher<MasterRow>(field.lookupEndpoint, (row) => ({
            value: row.id,
            label: String(row.name ?? row.code ?? row.id),
          }))
        : undefined,
    } as FieldConfig<MasterValues>;
  return { ...common, type } as FieldConfig<MasterValues>;
}

function makeColumns(meta: ResourceMeta) {
  return column.columns(
    meta.columns.map((definition) =>
      column.accessor(definition.key, {
        header: definition.header,
        size: definition.key === "name" ? 240 : definition.type === "boolean" ? 112 : 160,
        meta: { compactFixed: definition.key !== "name" },
        cell: ({ row }) => {
          const value = getColumnValue(row.original, definition);
          if (definition.type === "boolean" && typeof value === "boolean")
            return (
              <span
                className={
                  value
                    ? "inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                    : "inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                }
              >
                {value ? "Active" : "Inactive"}
              </span>
            );
          return value === null || value === undefined || value === "" ? (
            <span className="text-muted-foreground">—</span>
          ) : (
            String(value)
          );
        },
      }),
    ),
  );
}

export default function MasterPage({ resource }: { resource: string }) {
  const { user } = useAuth();
  const query = useResourceMeta(resource, user?.companyId, user?.authorityRevision);
  const meta = query.data;
  const config = useMemo(() => {
    if (!meta) return undefined;
    const fields = meta.fields.map(toField);
    const editable = editableFields(meta.fields);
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
        editFields: editable.map(toField),
        editSchema: buildFormZodSchema({
          fields: editable.map((field) => ({ ...field, required: false })),
        }),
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
    const capabilities = resourceCapabilities(meta.permissions, meta.noDelete);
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
      create: capabilities.create
        ? (values: MasterValues) => base.create(clean(values) as Partial<MasterValues>)
        : undefined,
      update: capabilities.update
        ? (id: string, values: MasterValues) =>
            base.update(id, clean(values, true) as Partial<MasterValues>)
        : undefined,
      remove: capabilities.delete ? base.remove : undefined,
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
