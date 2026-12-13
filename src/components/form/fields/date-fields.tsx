import { ProFormDatePicker, ProFormDateRangePicker } from "@ant-design/pro-components";
import type { ComponentProps } from "react";
import { DATE_FORMAT } from "@/constants";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";

type BaseDatePickerProps = ComponentProps<typeof ProFormDatePicker>;
type BaseDateRangePickerProps = ComponentProps<typeof ProFormDateRangePicker>;

function buildDisabledDate(disablePast: boolean, disableFuture: boolean) {
  if (!disablePast && !disableFuture) return undefined;
  return (current: { valueOf: () => number }) => {
    if (!current) return false;
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    const ms = current.valueOf();
    return (disablePast && ms < start.getTime()) || (disableFuture && ms > end.getTime());
  };
}

export interface DateFieldProps
  extends Omit<BaseDatePickerProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  format?: string;
  disablePast?: boolean;
  disableFuture?: boolean;
}

export function DateField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  format = DATE_FORMAT,
  disablePast = false,
  disableFuture = false,
  fieldProps,
  ...props
}: DateFieldProps) {
  return (
    <ProFormDatePicker
      label={label}
      rules={buildFieldRules({ label, required, requiredMessage, zodSchema, rules })}
      fieldProps={{
        format,
        className: "w-full",
        disabledDate: fieldProps?.disabledDate ?? buildDisabledDate(disablePast, disableFuture),
        ...fieldProps,
      }}
      {...props}
    />
  );
}

export interface DateRangeFieldProps
  extends Omit<BaseDateRangePickerProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  format?: string;
  disablePast?: boolean;
  disableFuture?: boolean;
}

export function DateRangeField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  format = DATE_FORMAT,
  disablePast = false,
  disableFuture = false,
  fieldProps,
  ...props
}: DateRangeFieldProps) {
  return (
    <ProFormDateRangePicker
      label={label}
      rules={buildFieldRules({ label, required, requiredMessage, zodSchema, rules })}
      fieldProps={{
        format,
        className: "w-full",
        disabledDate: fieldProps?.disabledDate ?? buildDisabledDate(disablePast, disableFuture),
        ...fieldProps,
      }}
      {...props}
    />
  );
}
