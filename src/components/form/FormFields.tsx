import {
  ProFormDatePicker,
  ProFormDateRangePicker,
  ProFormDigit,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProFormTextArea,
} from "@ant-design/pro-components";
import type { Rule } from "antd/es/form";
import { useState, type ComponentProps } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ZodType } from "zod";
import { useDebounce } from "@/hooks/use-debounce";
import {
  DATE_FORMAT,
  DEFAULT_AMOUNT_PRECISION,
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_PERCENT_PRECISION,
  DEFAULT_QUANTITY_PRECISION,
  MAX_CODE_LENGTH,
  MAX_TEXTAREA_LENGTH,
  REGEX_PATTERNS,
} from "@/constants";

// ---------------------------------------------------------------------------
// Validation Helpers
// ---------------------------------------------------------------------------

function zodRule<T = unknown>(schema: ZodType<T>): Rule {
  return {
    validator: async (_, value) => {
      if (value === undefined || value === null || value === "") {
        return;
      }
      const result = schema.safeParse(value);
      if (!result.success) {
        const message = result.error.issues[0]?.message ?? "Invalid value";
        throw new Error(message);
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

function buildFieldRules({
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

  if (zodSchema) {
    built.push(zodRule(zodSchema));
  }

  return [...built, ...rules];
}

// ---------------------------------------------------------------------------
// TextField
// ---------------------------------------------------------------------------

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
  email: {
    type: "email",
    message: "Enter a valid email address",
  },
  phone: {
    pattern: REGEX_PATTERNS.PHONE,
    message: "Enter a valid phone number",
  },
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

  if (preset) {
    extraRules.push(TEXT_PRESET_RULES[preset]);
  }
  if (minLength !== undefined) {
    extraRules.push({
      min: minLength,
      message: `${label ?? "This field"} must be at least ${minLength} characters`,
    });
  }
  if (maxLength !== undefined) {
    extraRules.push({
      max: maxLength,
      message: `${label ?? "This field"} cannot exceed ${maxLength} characters`,
    });
  }

  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules: [...extraRules, ...rules],
  });

  return (
    <ProFormText
      label={label}
      rules={mergedRules}
      normalize={
        normalize ??
        (trim
          ? (value: unknown) => (typeof value === "string" ? value.trimStart() : value)
          : undefined)
      }
      fieldProps={{
        maxLength,
        allowClear: true,
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// CodeField
// ---------------------------------------------------------------------------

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
  const mergedRules = buildFieldRules({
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
  });

  return (
    <ProFormText
      label={label}
      rules={mergedRules}
      normalize={(value: unknown) => {
        if (typeof value !== "string") return value;
        const trimmed = value.trim();
        return uppercase ? trimmed.toUpperCase() : trimmed;
      }}
      fieldProps={{
        maxLength,
        allowClear: true,
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// AmountField
// ---------------------------------------------------------------------------

type BaseProFormDigitProps = ComponentProps<typeof ProFormDigit>;

export interface AmountFieldProps
  extends Omit<BaseProFormDigitProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  currencySymbol?: string;
  precision?: number;
  positive?: boolean;
  allowNegative?: boolean;
  maxAmount?: number;
}

export function AmountField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  currencySymbol = DEFAULT_CURRENCY_SYMBOL,
  precision = DEFAULT_AMOUNT_PRECISION,
  positive = false,
  allowNegative = false,
  maxAmount,
  min,
  max,
  fieldProps,
  ...props
}: AmountFieldProps) {
  const effectiveMin = min ?? (allowNegative ? undefined : 0);
  const effectiveMax = max ?? maxAmount;
  const amountRules: Rule[] = [];

  if (positive) {
    amountRules.push({
      validator: async (_, value) => {
        if (value === undefined || value === null || value === "") return;
        if (Number(value) <= 0) {
          throw new Error(`${label ?? "Amount"} must be greater than 0`);
        }
      },
    });
  } else if (!allowNegative) {
    amountRules.push({
      validator: async (_, value) => {
        if (value === undefined || value === null || value === "") return;
        if (Number(value) < 0) {
          throw new Error(`${label ?? "Amount"} cannot be negative`);
        }
      },
    });
  }

  if (effectiveMax !== undefined) {
    amountRules.push({
      validator: async (_, value) => {
        if (value === undefined || value === null || value === "") return;
        if (Number(value) > effectiveMax) {
          throw new Error(`${label ?? "Amount"} cannot exceed ${currencySymbol}${effectiveMax}`);
        }
      },
    });
  }

  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules: [...amountRules, ...rules],
  });

  return (
    <ProFormDigit
      label={label}
      min={effectiveMin}
      max={effectiveMax}
      rules={mergedRules}
      fieldProps={{
        precision,
        prefix: currencySymbol,
        formatter: (value) =>
          value === undefined || value === null
            ? ""
            : `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ","),
        parser: (value) => {
          const cleaned = (value ?? "").replace(/,/g, "");
          return cleaned === "" ? 0 : Number(cleaned);
        },
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// QuantityField
// ---------------------------------------------------------------------------

export interface QuantityFieldProps
  extends Omit<BaseProFormDigitProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  precision?: number;
  positive?: boolean;
  uom?: string;
}

export function QuantityField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  precision = DEFAULT_QUANTITY_PRECISION,
  positive = true,
  uom,
  min,
  fieldProps,
  ...props
}: QuantityFieldProps) {
  const effectiveMin = min ?? 0;
  const qtyRules: Rule[] = [];

  if (positive) {
    qtyRules.push({
      validator: async (_, value) => {
        if (value === undefined || value === null || value === "") return;
        if (Number(value) <= 0) {
          throw new Error(`${label ?? "Quantity"} must be greater than 0`);
        }
      },
    });
  }

  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules: [...qtyRules, ...rules],
  });

  return (
    <ProFormDigit
      label={label}
      min={effectiveMin}
      rules={mergedRules}
      fieldProps={{
        precision,
        suffix: uom,
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// PercentField
// ---------------------------------------------------------------------------

export interface PercentFieldProps
  extends Omit<BaseProFormDigitProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  precision?: number;
}

export function PercentField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  precision = DEFAULT_PERCENT_PRECISION,
  min = 0,
  max = 100,
  fieldProps,
  ...props
}: PercentFieldProps) {
  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules: [
      {
        validator: async (_, value) => {
          if (value === undefined || value === null || value === "") return;
          const num = Number(value);
          if (num < min || num > max) {
            throw new Error(`${label ?? "Percentage"} must be between ${min}% and ${max}%`);
          }
        },
      },
      ...rules,
    ],
  });

  return (
    <ProFormDigit
      label={label}
      min={min}
      max={max}
      rules={mergedRules}
      fieldProps={{
        precision,
        suffix: "%",
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// DateField & DateRangeField
// ---------------------------------------------------------------------------

type BaseDatePickerProps = ComponentProps<typeof ProFormDatePicker>;
type BaseDateRangePickerProps = ComponentProps<typeof ProFormDateRangePicker>;

function getStartOfTodayMs() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime();
}

function getEndOfTodayMs() {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  return now.getTime();
}

function buildDisabledDate(disablePast: boolean, disableFuture: boolean) {
  if (!disablePast && !disableFuture) return undefined;
  return (current: { valueOf: () => number }) => {
    if (!current) return false;
    const ms = current.valueOf();
    if (disablePast && ms < getStartOfTodayMs()) return true;
    if (disableFuture && ms > getEndOfTodayMs()) return true;
    return false;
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
  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules,
  });

  return (
    <ProFormDatePicker
      label={label}
      rules={mergedRules}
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
  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules,
  });

  return (
    <ProFormDateRangePicker
      label={label}
      rules={mergedRules}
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

// ---------------------------------------------------------------------------
// SelectField
// ---------------------------------------------------------------------------

type BaseProFormSelectProps = ComponentProps<typeof ProFormSelect>;

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends Omit<BaseProFormSelectProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  loading?: boolean;
  fetchOptions?: (search: string) => Promise<SelectOption[]>;
  searchDebounceMs?: number;
}

export function SelectField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  loading,
  showSearch = true,
  allowClear = true,
  fetchOptions,
  searchDebounceMs = 300,
  options,
  fieldProps,
  ...props
}: SelectFieldProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, searchDebounceMs);
  const isAsync = Boolean(fetchOptions);

  const asyncQuery = useQuery({
    queryKey: ["async-select", String(props.name ?? label ?? "select"), debouncedSearch],
    queryFn: () => fetchOptions!(debouncedSearch),
    enabled: isAsync,
  });

  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules,
  });

  return (
    <ProFormSelect
      label={label}
      rules={mergedRules}
      showSearch={showSearch}
      allowClear={allowClear}
      options={isAsync ? (asyncQuery.data ?? []) : options}
      fieldProps={{
        loading: Boolean(loading || (isAsync && asyncQuery.isFetching)),
        optionFilterProp: "label",
        ...(isAsync
          ? {
              filterOption: false,
              onSearch: (val: string) => setSearch(val),
            }
          : {}),
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// TextAreaField
// ---------------------------------------------------------------------------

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
    maxLength !== undefined
      ? [
          {
            max: maxLength,
            message: `${label ?? "This field"} cannot exceed ${maxLength} characters`,
          },
        ]
      : [];

  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules: [...extraRules, ...rules],
  });

  return (
    <ProFormTextArea
      label={label}
      rules={mergedRules}
      fieldProps={{
        rows,
        maxLength,
        showCount,
        ...fieldProps,
      }}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------
// SwitchField
// ---------------------------------------------------------------------------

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
  const mergedRules = buildFieldRules({
    label,
    required,
    requiredMessage,
    zodSchema,
    rules,
  });

  return <ProFormSwitch label={label} rules={mergedRules} {...props} />;
}
