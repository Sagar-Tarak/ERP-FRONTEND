import {
  AmountField,
  DateField,
  PercentField,
  QuantityField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
} from "@/components/form";
export const COMPONENT_ALLOWLIST = {
  text: TextField,
  textarea: TextAreaField,
  number: QuantityField,
  decimal: AmountField,
  select: SelectField,
  "async-select": SelectField,
  switch: SwitchField,
  date: DateField,
  percent: PercentField,
} as const;
export type AllowedWidget = keyof typeof COMPONENT_ALLOWLIST;
