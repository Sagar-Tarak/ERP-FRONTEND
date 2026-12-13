import { ProFormTextArea } from "@ant-design/pro-components";
import type { Rule } from "antd/es/form";
import type { ComponentProps } from "react";
import { MAX_TEXTAREA_LENGTH } from "@/constants";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";
type BaseProFormTextAreaProps = ComponentProps<typeof ProFormTextArea>;
export interface TextAreaFieldProps
  extends Omit<BaseProFormTextAreaProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  maxLength?: number;
  rows?: number;
  showCount?: boolean;
}
export function TextAreaField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  maxLength = MAX_TEXTAREA_LENGTH,
  rows = 3,
  showCount = true,
  fieldProps,
  ...props
}: TextAreaFieldProps) {
  const extraRules: Rule[] =
    maxLength === undefined
      ? []
      : [
          {
            max: maxLength,
            message: `${label ?? "This field"} cannot exceed ${maxLength} characters`,
          },
        ];
  return (
    <ProFormTextArea
      label={label}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [...extraRules, ...rules],
      })}
      fieldProps={{ rows, maxLength, showCount, ...fieldProps }}
      {...props}
    />
  );
}
