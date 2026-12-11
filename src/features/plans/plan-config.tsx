import { StatusBadge } from "@/components/common";
import { createDataTableColumnHelper } from "@/components/data-table";
import type { FieldConfig } from "@/components/form";
import { createResourceConfig, type ResourceFormConfig } from "@/components/page";
import { Badge } from "@/components/ui/badge";
import type { Company } from "@/features/companies";
import { formatCurrency, formatDate } from "@/lib/format";
import { planSchema, type AssignSubscriptionFormValues, type PlanFormValues } from "./plan.schema";
import type { CompanySubscription, Plan } from "./plan.types";

const planCol = createDataTableColumnHelper<Plan>();
const subCol = createDataTableColumnHelper<CompanySubscription>();

export const planFields: FieldConfig<PlanFormValues>[] = [
  { type: "text", name: "name", label: "Plan Name", required: true, colSpan: 24 },
  {
    type: "amount",
    name: "monthlyPrice",
    label: "Monthly Price",
    required: true,
    colSpan: 12,
    initialValue: 0,
  },
  {
    type: "amount",
    name: "yearlyPrice",
    label: "Yearly Price",
    required: true,
    colSpan: 12,
    initialValue: 0,
  },
  {
    type: "select",
    name: "status",
    label: "Status",
    required: true,
    colSpan: 12,
    initialValue: "active",
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
      { label: "Deprecated", value: "deprecated" },
    ],
  },
  {
    type: "switch",
    name: "isPublic",
    label: "Publicly Visible",
    colSpan: 12,
    initialValue: true,
  },
  { type: "textarea", name: "description", label: "Description", colSpan: 24 },
];

export const planFormConfig: ResourceFormConfig<PlanFormValues, Plan> = {
  modalSize: "lg",
  fields: planFields,
  schema: planSchema,
  mapRecordToForm: (p) => ({
    ...p,
    description: p.description ?? undefined,
    monthlyPrice: Number(p.monthlyPrice),
    yearlyPrice: Number(p.yearlyPrice),
  }),
};

export const planColumns = planCol.columns([
  planCol.accessor("name", { header: "Plan Name", size: 200 }),
  planCol.accessor("monthlyPrice", {
    header: "Monthly",
    size: 130,
    cell: ({ getValue }) => formatCurrency(getValue()),
  }),
  planCol.accessor("yearlyPrice", {
    header: "Yearly",
    size: 130,
    cell: ({ getValue }) => formatCurrency(getValue()),
  }),
  planCol.accessor("status", {
    header: "Status",
    size: 110,
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  planCol.accessor("isPublic", {
    header: "Visibility",
    size: 110,
    cell: ({ getValue }) => <Badge variant="outline">{getValue() ? "Public" : "Private"}</Badge>,
  }),
]);

export const subColumns = subCol.columns([
  subCol.accessor("companyName", { header: "Company", size: 220 }),
  subCol.accessor("planName", { header: "Plan", size: 150 }),
  subCol.accessor("status", {
    header: "Status",
    size: 120,
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  subCol.accessor("currentPeriodStart", {
    header: "Start Date",
    size: 130,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  subCol.accessor("currentPeriodEnd", {
    header: "Renewal / End",
    size: 130,
    cell: ({ getValue }) => formatDate(getValue()),
  }),
]);

export function buildAssignPlanFields(
  companies: Company[],
  plans: Plan[],
): FieldConfig<AssignSubscriptionFormValues>[] {
  return [
    {
      type: "select",
      name: "companyId",
      label: "Company",
      required: true,
      colSpan: 24,
      options: companies.map((c) => ({
        label: `${c.name} (${c.slug})`,
        value: c.id,
      })),
    },
    {
      type: "select",
      name: "planId",
      label: "Plan",
      required: true,
      colSpan: 12,
      options: plans.map((p) => ({ label: p.name, value: p.id })),
    },
    {
      type: "select",
      name: "status",
      label: "Status",
      required: true,
      colSpan: 12,
      initialValue: "active",
      options: [
        { label: "Trial", value: "trial" },
        { label: "Active", value: "active" },
        { label: "Past Due", value: "past_due" },
        { label: "Cancelled", value: "cancelled" },
      ],
    },
    {
      type: "quantity",
      name: "periodDays",
      label: "Duration (Days)",
      required: true,
      precision: 0,
      colSpan: 12,
      initialValue: 30,
    },
    { type: "text", name: "reason", label: "Reason / Note", colSpan: 12 },
  ];
}

export const planResourceConfig = createResourceConfig<Plan, PlanFormValues>({
  title: "Plans",
  entityName: "Plan",
  permissionPrefix: "plans",
  columns: planColumns,
  form: planFormConfig,
});
