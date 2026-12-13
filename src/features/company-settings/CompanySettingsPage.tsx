import { useMemo } from "react";
import { Building2, Calculator, CalendarDays, Hash, Shield } from "lucide-react";
import { AppTabs, type AppTabItem } from "@/components/common";
import { BaseForm } from "@/components/form";
import { AppPageContainer } from "@/components/pro";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { CompanyRolesAccessTab } from "@/features/access/CompanyRolesAccessTab";
import { useAuth } from "@/hooks/use-auth";
import { companySchema, mapCompanyToForm, type CompanyFormValues } from "@/features/companies";
import { getApiErrorMessage } from "@/services/api";
import {
  useAccountingSettingsQuery,
  useBankAccountOptionsQuery,
  useCurrentCompanyQuery,
  useLedgerOptionsQuery,
  useUpdateAccountingSettingsMutation,
  useUpdateCurrentCompanyMutation,
} from "./company-settings.api";
import {
  buildAccountingSettingsFields,
  companySettingsProfileFields,
  mapAccountingToForm,
} from "./company-settings-config";
import {
  accountingSettingsSchema,
  type AccountingSettingsFormValues,
} from "./company-settings.schema";
import { DocumentNumberingTab } from "./DocumentNumberingTab";
import { FiscalYearsTab } from "./FiscalYearsTab";

function GeneralSettingsTab() {
  const profileQuery = useCurrentCompanyQuery();
  const updateProfileMutation = useUpdateCurrentCompanyMutation();

  if (profileQuery.isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (profileQuery.error || !profileQuery.data) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load company profile</AlertTitle>
        <AlertDescription>
          {profileQuery.error ? getApiErrorMessage(profileQuery.error) : "Company not found"}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <BaseForm<CompanyFormValues>
      mode="page"
      title="Organization Profile & Locale"
      description="Manage your registered company details, GST/tax number, fiscal year, and date format."
      fields={companySettingsProfileFields}
      schema={companySchema}
      initialValues={mapCompanyToForm(profileQuery.data)}
      submitText="Save Profile"
      successMessage="Company settings updated"
      onSubmit={(values) => updateProfileMutation.mutateAsync(values)}
    />
  );
}

function AccountingSettingsTab() {
  const accountingQuery = useAccountingSettingsQuery();
  const ledgersQuery = useLedgerOptionsQuery();
  const bankAccountsQuery = useBankAccountOptionsQuery();
  const updateAccountingMutation = useUpdateAccountingSettingsMutation();

  const fields = useMemo(
    () => buildAccountingSettingsFields(ledgersQuery.data ?? [], bankAccountsQuery.data ?? []),
    [bankAccountsQuery.data, ledgersQuery.data],
  );

  if (accountingQuery.isLoading) {
    return <Skeleton className="h-80 w-full rounded-xl" />;
  }

  if (accountingQuery.error || !accountingQuery.data) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load accounting settings</AlertTitle>
        <AlertDescription>
          {accountingQuery.error
            ? getApiErrorMessage(accountingQuery.error)
            : "Accounting settings not found"}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <BaseForm<AccountingSettingsFormValues>
      mode="page"
      title="Default Accounting Mappings"
      description="Configure default ledger and bank accounts used when posting purchase vouchers and payments."
      fields={fields}
      schema={accountingSettingsSchema}
      initialValues={mapAccountingToForm(accountingQuery.data)}
      submitText="Save Accounting Defaults"
      successMessage="Accounting defaults updated"
      onSubmit={(values) => updateAccountingMutation.mutateAsync(values)}
    />
  );
}

export default function CompanySettingsPage() {
  const { can } = useAuth();
  const tabItems: AppTabItem[] = [
    {
      key: "general",
      label: "General & Locale",
      icon: Building2,
      content: <GeneralSettingsTab />,
    },
    ...(can("accounting:read")
      ? [
          {
            key: "accounting",
            label: "Accounting Defaults",
            icon: Calculator,
            content: <AccountingSettingsTab />,
          },
          {
            key: "fiscal",
            label: "Fiscal Years & Periods",
            icon: CalendarDays,
            content: <FiscalYearsTab />,
          },
        ]
      : []),
    ...(can("code_config:read")
      ? [
          {
            key: "numbering",
            label: "Document Numbering",
            icon: Hash,
            content: <DocumentNumberingTab />,
          },
        ]
      : []),
    ...(can("members:manage")
      ? [
          {
            key: "access",
            label: "Roles & Permissions",
            icon: Shield,
            content: <CompanyRolesAccessTab />,
          },
        ]
      : []),
  ];

  return (
    <AppPageContainer title="Company Settings">
      <AppTabs urlParam="tab" variant="line" items={tabItems} />
    </AppPageContainer>
  );
}
