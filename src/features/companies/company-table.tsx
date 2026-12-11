import { BaseForm } from "@/components/form";
import { useCreateCompanyUserMutation } from "./companies.api";
import { createCompanyUserFields } from "./company-config";
import { createCompanyUserSchema, type CreateCompanyUserFormValues } from "./company.schema";
import type { Company } from "./company.types";

export function CreateCompanyAdminModal({
  target,
  onClose,
}: {
  target: Company | null;
  onClose: () => void;
}) {
  const createUserMutation = useCreateCompanyUserMutation();

  return (
    <BaseForm<CreateCompanyUserFormValues>
      mode="modal"
      modalSize="sm"
      title={target ? `Create Admin — ${target.name}` : "Create Company Admin"}
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      fields={createCompanyUserFields}
      schema={createCompanyUserSchema}
      successMessage="Company user created"
      onSubmit={async (values) => {
        if (!target) return;
        await createUserMutation.mutateAsync({ companyId: target.id, values });
      }}
    />
  );
}
