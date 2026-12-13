import { useMemo } from "react";
import { MoreHorizontal, UserCheck, UserPlus, UserX } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { DataTable, createDataTableColumnHelper } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
          size: 68,
          cell: ({ row }) => {
            const m = row.original;
            return (
              <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Member actions"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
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
                      {m.isActive ? (
                        <>
                          <UserX className="h-3.5 w-3.5 text-rose-600" />
                          <span>Deactivate</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Activate</span>
                        </>
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          },
        }),
      ]),
    [companyId, revision, notify, updateMemberMutation],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">People</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            View company members and manage their account status.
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
