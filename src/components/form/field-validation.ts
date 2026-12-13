import type { Rule } from "antd/es/form";
import type { ZodType } from "zod";

function zodRule<T = unknown>(schema: ZodType<T>): Rule {
  return {
    validator: async (_, value) => {
      if (value === undefined || value === null || value === "") return;
      const result = schema.safeParse(value);
      if (!result.success) {
        throw new Error(result.error.issues[0]?.message ?? "Invalid value");
      }
    },
  };
}

export interface CommonFieldValidation {
  label?: string;
  required?: boolean;
  requiredMessage?: string;
  zodSchema?: ZodType<unknown>;
  rules?: Rule[];
}

export function buildFieldRules({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
}: CommonFieldValidation): Rule[] {
  const built: Rule[] = [];
  if (required) {
    built.push({
      required: true,
      message: requiredMessage ?? `${label ?? "This field"} is required`,
    });
  }
  if (zodSchema) built.push(zodRule(zodSchema));
  return [...built, ...rules];
}
