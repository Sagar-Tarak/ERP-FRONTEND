import { ProFormText } from "@ant-design/pro-components";
import type { Rule } from "antd/es/form";
import type { ComponentProps } from "react";
import { MAX_CODE_LENGTH, REGEX_PATTERNS } from "@/constants";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";

type BaseProFormTextProps = ComponentProps<typeof ProFormText>;

export type TextFieldPreset = "email" | "phone";

export interface TextFieldProps
  extends Omit<BaseProFormTextProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  minLength?: number;
  maxLength?: number;
  preset?: TextFieldPreset;
  trim?: boolean;
}

const TEXT_PRESET_RULES: Record<TextFieldPreset, Rule> = {
  email: { type: "email", message: "Enter a valid email address" },
  phone: { pattern: REGEX_PATTERNS.PHONE, message: "Enter a valid phone number" },
};

export function TextField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  minLength,
  maxLength,
  preset,
  trim = true,
  fieldProps,
  normalize,
  ...props
}: TextFieldProps) {
  const extraRules: Rule[] = [];
  if (preset) extraRules.push(TEXT_PRESET_RULES[preset]);
  if (minLength !== undefined)
    extraRules.push({
      min: minLength,
      message: `${label ?? "This field"} must be at least ${minLength} characters`,
    });
  if (maxLength !== undefined)
    extraRules.push({
      max: maxLength,
      message: `${label ?? "This field"} cannot exceed ${maxLength} characters`,
    });
  return (
    <ProFormText
      label={label}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [...extraRules, ...rules],
      })}
      normalize={
        normalize ??
        (trim
          ? (value: unknown) => (typeof value === "string" ? value.trimStart() : value)
          : undefined)
      }
      fieldProps={{ maxLength, allowClear: true, ...fieldProps }}
      {...props}
    />
  );
}

export interface CodeFieldProps
  extends Omit<BaseProFormTextProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  maxLength?: number;
  uppercase?: boolean;
}

export function CodeField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  maxLength = MAX_CODE_LENGTH,
  uppercase = true,
  fieldProps,
  ...props
}: CodeFieldProps) {
  return (
    <ProFormText
      label={label}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [
          {
            pattern: REGEX_PATTERNS.CODE,
            message: `${label ?? "Code"} can only contain letters, numbers, '-' and '_'`,
          },
          ...rules,
        ],
      })}
      normalize={(value: unknown) => {
        if (typeof value !== "string") return value;
        const trimmed = value.trim();
        return uppercase ? trimmed.toUpperCase() : trimmed;
      }}
      fieldProps={{ maxLength, allowClear: true, ...fieldProps }}
      {...props}
    />
  );
}
