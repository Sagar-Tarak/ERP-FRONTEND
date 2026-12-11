import type { FieldConfig } from "@/components/form";
import type { FeatureFormValues } from "./feature.schema";

export const featureFields: FieldConfig<FeatureFormValues>[] = [
  {
    type: "text",
    name: "key",
    label: "Feature Key",
    required: true,
    colSpan: 12,
    placeholder: "e.g. rfq_enabled",
  },
  {
    type: "text",
    name: "name",
    label: "Display Name",
    required: true,
    colSpan: 12,
  },
  {
    type: "select",
    name: "category",
    label: "Category",
    required: true,
    colSpan: 12,
    initialValue: "purchase",
    options: [
      { label: "Purchase", value: "purchase" },
      { label: "Finance", value: "finance" },
      { label: "Admin", value: "admin" },
    ],
  },
  {
    type: "switch",
    name: "defaultValue",
    label: "Enabled by Default",
    colSpan: 12,
    initialValue: false,
  },
  { type: "textarea", name: "description", label: "Description", colSpan: 24 },
];
