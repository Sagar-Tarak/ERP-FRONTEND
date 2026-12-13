import { useMemo } from "react";
import { UserPlus } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { DataTable, createDataTableColumnHelper } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNotify } from "@/hooks";
import { formatDate } from "@/lib/format";
import { getApiErrorMessage } from "@/services/api";
import { useUpdateCompanyMemberMutation } from "./companies.api";
import type { CompanyMember } from "./company.types";

const memberCol = createDataTableColumnHelper<CompanyMember>();

interface CompanyUsersTabProps {
  companyId: string;
  revision: number;
  members: CompanyMember[];
  onCreateAdmin: () => void;
}

export function CompanyUsersTab({
  companyId,
  revision,
  members,
  onCreateAdmin,
}: CompanyUsersTabProps) {
  const notify = useNotify();
  const updateMemberMutation = useUpdateCompanyMemberMutation();

  const memberColumns = useMemo(
    () =>
      memberCol.columns([
        memberCol.accessor("name", { header: "Name", size: 190 }),
        memberCol.accessor("email", { header: "Email", size: 220 }),
        memberCol.accessor("role", {
          header: "Role",
          size: 140,
          cell: ({ getValue }) => (
            <Badge variant="outline" className="capitalize">
              {getValue().replace(/_/g, " ")}
            </Badge>
          ),
        }),
        memberCol.accessor("isActive", {
          header: "Status",
          size: 110,
          cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        }),
        memberCol.accessor("joinedAt", {
          header: "Joined",
          size: 130,
          cell: ({ getValue }) => formatDate(getValue()),
        }),
        memberCol.display({
          id: "actions",
          header: "Actions",
          size: 110,
          cell: ({ row }) => {
            const m = row.original;
            return (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={async () => {
                  try {
                    await updateMemberMutation.mutateAsync({
                      companyId,
                      memberId: m.id,
                      values: { isActive: !m.isActive, revision },
                    });
                    notify.success(`${m.name} ${m.isActive ? "deactivated" : "activated"}`);
                  } catch (err) {
                    notify.error(getApiErrorMessage(err));
                  }
                }}
              >
                {m.isActive ? "Deactivate" : "Activate"}
              </Button>
            );
          },
        }),
      ]),
    [companyId, revision, notify, updateMemberMutation],
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium">Company Users</h2>
          <p className="text-xs text-muted-foreground">
            Create an Owner or Admin account with email and password for this company.
          </p>
        </div>
        <Button size="sm" onClick={onCreateAdmin}>
          <UserPlus className="h-3.5 w-3.5" />
          Create Admin
        </Button>
      </div>
      <DataTable
        data={members}
        columns={memberColumns}
        getRowId={(row) => row.id}
        searchPlaceholder="Search users..."
      />
    </div>
  );
}
