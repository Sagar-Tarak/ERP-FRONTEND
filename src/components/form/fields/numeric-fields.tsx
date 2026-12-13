import { ProFormDigit } from "@ant-design/pro-components";
import type { Rule } from "antd/es/form";
import type { ComponentProps } from "react";
import {
  DEFAULT_AMOUNT_PRECISION,
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_PERCENT_PRECISION,
  DEFAULT_QUANTITY_PRECISION,
} from "@/constants";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";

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
  if (positive)
    amountRules.push({
      validator: async (_, value) => {
        if (value !== undefined && value !== null && value !== "" && Number(value) <= 0)
          throw new Error(`${label ?? "Amount"} must be greater than 0`);
      },
    });
  else if (!allowNegative)
    amountRules.push({
      validator: async (_, value) => {
        if (value !== undefined && value !== null && value !== "" && Number(value) < 0)
          throw new Error(`${label ?? "Amount"} cannot be negative`);
      },
    });
  if (effectiveMax !== undefined)
    amountRules.push({
      validator: async (_, value) => {
        if (value !== undefined && value !== null && value !== "" && Number(value) > effectiveMax)
          throw new Error(`${label ?? "Amount"} cannot exceed ${currencySymbol}${effectiveMax}`);
      },
    });
  return (
    <ProFormDigit
      label={label}
      min={effectiveMin}
      max={effectiveMax}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [...amountRules, ...rules],
      })}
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
  const qtyRules: Rule[] = positive
    ? [
        {
          validator: async (_, value) => {
            if (value !== undefined && value !== null && value !== "" && Number(value) <= 0)
              throw new Error(`${label ?? "Quantity"} must be greater than 0`);
          },
        },
      ]
    : [];
  return (
    <ProFormDigit
      label={label}
      min={min ?? 0}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [...qtyRules, ...rules],
      })}
      fieldProps={{ precision, suffix: uom, ...fieldProps }}
      {...props}
    />
  );
}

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
  const rangeRule: Rule = {
    validator: async (_, value) => {
      if (value !== undefined && value !== null && value !== "") {
        const num = Number(value);
        if (num < min || num > max)
          throw new Error(`${label ?? "Percentage"} must be between ${min}% and ${max}%`);
      }
    },
  };
  return (
    <ProFormDigit
      label={label}
      min={min}
      max={max}
      rules={buildFieldRules({
        label,
        required,
        requiredMessage,
        zodSchema,
        rules: [rangeRule, ...rules],
      })}
      fieldProps={{ precision, suffix: "%", ...fieldProps }}
      {...props}
    />
  );
}
