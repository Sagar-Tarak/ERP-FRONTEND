import { useCallback } from "react";
import { useConfirm } from "@/components/common";
import { useNotify } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import { useSetCompanyStatusMutation } from "./companies.api";
import type { Company } from "./company.types";

export function useToggleCompanyStatus() {
  const notify = useNotify();
  const confirm = useConfirm();
  const statusMutation = useSetCompanyStatusMutation();

  const toggleStatus = useCallback(
    (company: Company | null) => {
      if (!company) return;
      const nextActive = !company.isActive;
      const label = nextActive ? "Activate" : "Suspend";
      void confirm({
        title: `${label} ${company.name}?`,
        description: nextActive
          ? "Company users will regain access."
          : "Company users will be blocked from accessing this workspace.",
        confirmText: label,
        variant: nextActive ? "default" : "destructive",
        onConfirm: async () => {
          try {
            await statusMutation.mutateAsync({ id: company.id, isActive: nextActive });
            notify.success(`Company ${nextActive ? "activated" : "suspended"}`);
          } catch (err) {
            notify.error(getApiErrorMessage(err));
          }
        },
      });
    },
    [confirm, notify, statusMutation],
  );

  return { toggleStatus, isPending: statusMutation.isPending };
}
