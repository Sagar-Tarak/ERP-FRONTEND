import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getApi } from "@/services/api";

const widgetSchema = z.enum([
  "text",
  "textarea",
  "number",
  "decimal",
  "select",
  "async-select",
  "switch",
  "date",
]);
const endpointSchema = z.string().regex(/^\/(masters|lookups)\//);
const fieldSchema = z
  .object({
    name: z.string(),
    label: z.string(),
    widget: widgetSchema,
    required: z.boolean().optional(),
    initialValue: z.unknown().optional(),
    options: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    lookupEndpoint: endpointSchema.optional(),
    validation: z
      .object({
        minLength: z.number().optional(),
        maxLength: z.number().optional(),
        min: z.number().optional(),
        max: z.number().optional(),
        pattern: z.string().optional(),
        message: z.string().optional(),
      })
      .optional(),
    createOnly: z.boolean().optional(),
    updateable: z.boolean().optional(),
  })
  .strict();
export const resourceMetaSchema = z
  .object({
    key: z.string(),
    label: z.string(),
    endpoint: endpointSchema,
    domain: z.enum(["inventory", "finance", "warehouse", "accounts"]),
    permissions: z.record(z.string(), z.string()),
    pagination: z.object({
      mode: z.literal("offset"),
      defaultPageSize: z.number(),
      maxPageSize: z.number(),
    }),
    columns: z.array(
      z.object({
        key: z.string(),
        header: z.string(),
        type: z.string(),
        sortable: z.boolean().optional(),
        searchable: z.boolean().optional(),
        filterable: z.boolean().optional(),
        enumValues: z.array(z.string()).optional(),
        accessorFallback: z.array(z.string()).optional(),
        displayPath: z
          .string()
          .regex(/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)*$/)
          .optional(),
      }),
    ),
    fields: z.array(fieldSchema),
    noDelete: z.boolean().optional(),
    authorityRevision: z.number(),
    schemaVersion: z.number(),
  })
  .strict();
export type ResourceMeta = z.infer<typeof resourceMetaSchema>;
export function useResourceMeta(
  resource: string,
  companyId?: string | null,
  authorityRevision?: number,
) {
  return useQuery({
    queryKey: ["meta", "resource", resource, companyId, authorityRevision],
    queryFn: async () => resourceMetaSchema.parse(await getApi(`/meta/resources/${resource}`)),
    enabled: Boolean(resource && companyId),
  });
}
