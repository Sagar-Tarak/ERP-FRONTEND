import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Can } from "@/components/auth/Can";
import { Button } from "@/components/ui/button";
import type { ResourcePermissions } from "./create-resource-config";

export function ResourcePageHeader({
  extra,
  canCreate,
  permission,
  entityName,
  onCreate,
}: {
  extra?: ReactNode;
  canCreate: boolean;
  permission?: ResourcePermissions["create"];
  entityName: string;
  onCreate: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {extra}
      {canCreate ? (
        <Can permission={permission}>
          <Button type="button" size="sm" onClick={onCreate}>
            <Plus aria-hidden="true" className="size-4" /> Add {entityName}
          </Button>
        </Can>
      ) : null}
    </div>
  );
}
