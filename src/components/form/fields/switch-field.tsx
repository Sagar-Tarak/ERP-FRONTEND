import { ProFormSwitch } from "@ant-design/pro-components";
import type { ComponentProps } from "react";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";
type BaseProFormSwitchProps = ComponentProps<typeof ProFormSwitch>;
export interface SwitchFieldProps
  extends Omit<BaseProFormSwitchProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
}
export function SwitchField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  ...props
}: SwitchFieldProps) {
  return (
    <ProFormSwitch
      label={label}
      rules={buildFieldRules({ label, required, requiredMessage, zodSchema, rules })}
      {...props}
    />
  );
}
