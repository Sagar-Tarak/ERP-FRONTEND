import { Link } from "react-router";
import { Eye, Power, UserPlus } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { createDataTableColumnHelper } from "@/components/data-table";
import type { FieldConfig } from "@/components/form";
import {
  createResourceConfig,
  type ResourceFormConfig,
  type RowActionConfig,
} from "@/components/page";
import {
  companySchema,
  type CompanyFormValues,
  type CreateCompanyUserFormValues,
} from "./company.schema";
import type { Company } from "./company.types";

const col = createDataTableColumnHelper<Company>();

export const companyFields: FieldConfig<CompanyFormValues>[] = [
  { type: "text", name: "name", label: "Company Name", required: true, colSpan: 24 },
  { type: "text", name: "email", label: "Email", preset: "email", colSpan: 12 },
  { type: "text", name: "phone", label: "Phone", preset: "phone", colSpan: 12 },
  { type: "text", name: "taxNumber", label: "GST / Tax Number", colSpan: 12 },
  { type: "text", name: "website", label: "Website", colSpan: 12 },
  { type: "text", name: "addressLine1", label: "Address Line 1", colSpan: 12 },
  { type: "text", name: "addressLine2", label: "Address Line 2", colSpan: 12 },
  { type: "text", name: "city", label: "City", colSpan: 8 },
  { type: "text", name: "state", label: "State", colSpan: 8 },
  { type: "text", name: "postalCode", label: "Postal Code", colSpan: 8 },
];

export const companyLocaleFields: FieldConfig<CompanyFormValues>[] = [
  { type: "text", name: "country", label: "Country Code", colSpan: 8 },
  {
    type: "select",
    name: "fiscalYearStart",
    label: "Fiscal Year Start",
    colSpan: 8,
    options: [
      { label: "April 1 (04-01)", value: "04-01" },
      { label: "January 1 (01-01)", value: "01-01" },
      { label: "July 1 (07-01)", value: "07-01" },
    ],
  },
  {
    type: "select",
    name: "dateFormat",
    label: "Date Format",
    colSpan: 8,
    options: [
      { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
      { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
      { label: "YYYY-MM-DD", value: "YYYY-MM-DD" },
    ],
  },
];

export const createCompanyUserFields: FieldConfig<CreateCompanyUserFormValues>[] = [
  {
    type: "text",
    name: "name",
    label: "Full Name",
    required: true,
    colSpan: 24,
  },
  {
    type: "text",
    name: "email",
    label: "Login Email",
    preset: "email",
    required: true,
    colSpan: 24,
  },
  {
    type: "text",
    name: "password",
    label: "Password",
    required: true,
    colSpan: 24,
    fieldProps: { type: "password", autoComplete: "new-password" },
  },
  {
    type: "select",
    name: "role",
    label: "Role",
    required: true,
    initialValue: "admin",
    colSpan: 24,
    options: [
      { label: "Owner", value: "owner" },
      { label: "Admin", value: "admin" },
      { label: "Purchase Manager", value: "purchase_manager" },
      { label: "Purchase Officer", value: "purchase_officer" },
      { label: "Store Keeper", value: "store_keeper" },
      { label: "Accounts", value: "accounts" },
      { label: "Viewer", value: "viewer" },
    ],
  },
];

export function mapCompanyToForm(company: Company): Partial<CompanyFormValues> {
  return {
    name: company.name,
    email: company.email ?? "",
    phone: company.phone ?? "",
    website: company.website ?? "",
    addressLine1: company.addressLine1 ?? "",
    addressLine2: company.addressLine2 ?? "",
    city: company.city ?? "",
    state: company.state ?? "",
    country: company.country,
    postalCode: company.postalCode ?? "",
    taxNumber: company.taxNumber ?? "",
    defaultCurrency: company.defaultCurrency,
    timezone: company.timezone,
    fiscalYearStart: company.fiscalYearStart,
    dateFormat: company.dateFormat,
  };
}

export const companyFormConfig: ResourceFormConfig<CompanyFormValues, Company> = {
  modalSize: "xl",
  fields: companyFields,
  schema: companySchema,
  mapRecordToForm: mapCompanyToForm,
};

export const companyColumns = col.columns([
  col.accessor("name", {
    header: "Company Name",
    size: 230,
    cell: ({ row }) => (
      <Link
        to={`/companies/${row.original.id}`}
        className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
      >
        {row.original.name}
      </Link>
    ),
  }),
  col.accessor("email", { header: "Email", size: 200 }),
  col.accessor("taxNumber", { header: "Tax / GST", size: 150 }),
  col.accessor("isActive", {
    header: "Status",
    size: 110,
    cell: ({ getValue }) => <StatusBadge status={getValue() ? "active" : "suspended"} />,
  }),
]);

export function createCompanyRowActions(handlers: {
  onCreateAdmin: (company: Company) => void;
  onToggleStatus: (company: Company) => void;
}): RowActionConfig<Company>[] {
  return [
    {
      key: "view",
      label: (row) => `View ${row.name}`,
      icon: Eye,
      to: (row) => `/companies/${row.id}`,
    },
    {
      key: "create-admin",
      label: (row) => `Create admin for ${row.name}`,
      icon: UserPlus,
      permission: "companies:update",
      onClick: handlers.onCreateAdmin,
    },
    {
      key: "toggle-status",
      label: (row) => (row.isActive ? `Suspend ${row.name}` : `Activate ${row.name}`),
      icon: Power,
      permission: "companies:update",
      className: (row) =>
        row.isActive
          ? "text-amber-600 hover:text-amber-700"
          : "text-emerald-600 hover:text-emerald-700",
      onClick: handlers.onToggleStatus,
    },
  ];
}

export const companyResourceConfig = createResourceConfig<Company, CompanyFormValues>({
  title: "Companies",
  entityName: "Company",
  columns: companyColumns,
  form: companyFormConfig,
  permissions: { create: "companies:create", update: "companies:update" },
});
