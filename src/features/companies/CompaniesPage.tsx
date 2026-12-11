import { useMemo, useState } from "react";
import { ResourcePage } from "@/components/page";
import { companiesApi } from "./companies.api";
import { companyResourceConfig, createCompanyRowActions } from "./company-config";
import type { CompanyFormValues } from "./company.schema";
import { CreateCompanyAdminModal } from "./company-table";
import type { Company } from "./company.types";
import { useToggleCompanyStatus } from "./use-company-detail";

export default function CompaniesPage() {
  const [adminTarget, setAdminTarget] = useState<Company | null>(null);
  const { toggleStatus } = useToggleCompanyStatus();

  const rowActions = useMemo(
    () =>
      createCompanyRowActions({
        onCreateAdmin: setAdminTarget,
        onToggleStatus: toggleStatus,
      }),
    [toggleStatus],
  );

  return (
    <>
      <ResourcePage<Company, CompanyFormValues>
        config={companyResourceConfig}
        api={companiesApi}
        rowActions={rowActions}
      />

      <CreateCompanyAdminModal target={adminTarget} onClose={() => setAdminTarget(null)} />
    </>
  );
}
