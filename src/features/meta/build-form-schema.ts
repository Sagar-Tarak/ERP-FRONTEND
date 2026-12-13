import { z } from "zod";
import type { ResourceMeta } from "./meta.api";

type Field = ResourceMeta["fields"][number];

function stringSchema(field: Field) {
  let schema = z.string();
  const rules = field.validation;
  if (field.required) schema = schema.min(1, rules?.message);
  if (rules?.minLength !== undefined) schema = schema.min(rules.minLength, rules.message);
  if (rules?.maxLength !== undefined) schema = schema.max(rules.maxLength, rules.message);
  if (rules?.pattern) schema = schema.regex(new RegExp(rules.pattern), rules.message);
  return schema;
}

function numberSchema(field: Field) {
  let schema = z.coerce.number();
  if (field.validation?.min !== undefined) {
    schema = schema.min(field.validation.min, field.validation.message);
  }
  if (field.validation?.max !== undefined) {
    schema = schema.max(field.validation.max, field.validation.message);
  }
  return schema;
}

function decimalSchema(field: Field) {
  const base = z.union([z.string(), z.number()]).transform((value) => String(value).trim());
  if (!field.required) return base;
  return base.refine((value) => value.length > 0, field.validation?.message ?? "Required");
}

function fieldSchema(field: Field): z.ZodType {
  if (field.widget === "number") {
    const schema = numberSchema(field);
    return field.required ? schema : schema.optional();
  }
  if (field.widget === "decimal") {
    const schema = decimalSchema(field);
    return field.required ? schema : schema.optional();
  }
  if (field.widget === "switch") {
    return field.required ? z.boolean() : z.boolean().optional();
  }
  const schema = stringSchema(field);
  return field.required ? schema : schema.optional();
}

export function buildFormZodSchema(meta: Pick<ResourceMeta, "fields">) {
  return z.object(Object.fromEntries(meta.fields.map((field) => [field.name, fieldSchema(field)])));
}
