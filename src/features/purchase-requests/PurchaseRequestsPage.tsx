import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Ban, Check, Eye, MoreHorizontal, Pencil, Plus, Send, X } from "lucide-react";
import { ReasonActionModal, StatusBadge } from "@/components/common";
import { DataTable, createDataTableColumnHelper } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/constants/routes";
import { useAuth, useNotify, usePermission, useTableQuery } from "@/hooks";
import { canDo } from "@/lib/lifecycle";
import { formatDate } from "@/lib/format";
import { getApiErrorMessage } from "@/services/api";
import {
  PR_QUERY_KEYS,
  purchaseRequestsApi,
  useApprovePurchaseRequest,
  useCancelPurchaseRequest,
  useRejectPurchaseRequest,
  useSubmitPurchaseRequest,
} from "./purchase-requests.api";
import type { PurchaseRequest } from "./purchase-requests.types";

const col = createDataTableColumnHelper<PurchaseRequest>();

export default function PurchaseRequestsPage() {
  const navigate = useNavigate();
  const notify = useNotify();
  const { can } = usePermission();
  const { user } = useAuth();
  const approvalRequired = user?.workflowPolicy?.prApprovalRequired !== false;
  const [rejectTarget, setRejectTarget] = useState<PurchaseRequest | null>(null);

  const tableQuery = useTableQuery<PurchaseRequest>({
    queryKey: PR_QUERY_KEYS.all,
    mode: "offset",
    queryFn: purchaseRequestsApi.listPage,
  });

  const submitMutation = useSubmitPurchaseRequest();
  const approveMutation = useApprovePurchaseRequest();
  const rejectMutation = useRejectPurchaseRequest();
  const cancelMutation = useCancelPurchaseRequest();

  const runAction = useCallback(
    async (fn: () => Promise<unknown>, successMessage: string) => {
      try {
        await fn();
        notify.success(successMessage);
      } catch (error) {
        notify.error(getApiErrorMessage(error));
      }
    },
    [notify],
  );

  const columns = useMemo(
    () =>
      col.columns([
        col.accessor("prNumber", { header: "PR Number", size: 150 }),
        col.accessor("title", { header: "Title", size: 240 }),
        col.accessor("priority", {
          header: "Priority",
          size: 110,
          cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        }),
        col.accessor("status", {
          header: "Status",
          size: 120,
          cell: ({ getValue }) => <StatusBadge status={getValue()} />,
        }),
        col.accessor((row) => row.departments?.name ?? "—", {
          id: "department",
          header: "Department",
          size: 160,
        }),
        col.accessor((row) => row._count?.purchaseRequestItems ?? 0, {
          id: "itemCount",
          header: "Items",
          size: 80,
        }),
        col.accessor("requiredDate", {
          header: "Required Date",
          size: 130,
          cell: ({ getValue }) => (getValue() ? formatDate(String(getValue())) : "—"),
        }),
        col.accessor("estimatedAmount", {
          header: "Est. Amount",
          size: 130,
          cell: ({ getValue }) =>
            getValue() !== null && getValue() !== undefined ? Number(getValue()).toFixed(2) : "—",
        }),
        col.display({
          id: "actions",
          header: "Actions",
          size: 68,
          cell: ({ row }) => {
            const pr = row.original;
            return (
              <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="icon-xs" aria-label="Row actions">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => navigate(`${ROUTES.PURCHASE_REQUESTS}/${pr.id}`)}
                    >
                      {canDo(pr, "edit") ? (
                        <>
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </>
                      )}
                    </DropdownMenuItem>
                    {canDo(pr, "submit") ? (
                      <DropdownMenuItem
                        onClick={() =>
                          void runAction(
                            () => submitMutation.mutateAsync({ id: pr.id }),
                            approvalRequired
                              ? "Purchase Request submitted"
                              : "Purchase Request approved",
                          )
                        }
                      >
                        <Send className="h-3.5 w-3.5 text-sky-600" />
                        <span>{approvalRequired ? "Submit" : "Submit & approve"}</span>
                      </DropdownMenuItem>
                    ) : null}
                    {canDo(pr, "approve") ? (
                      <DropdownMenuItem
                        onClick={() =>
                          void runAction(
                            () => approveMutation.mutateAsync({ id: pr.id }),
                            "Purchase Request approved",
                          )
                        }
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Approve</span>
                      </DropdownMenuItem>
                    ) : null}
                    {canDo(pr, "reject") ? (
                      <DropdownMenuItem variant="destructive" onClick={() => setRejectTarget(pr)}>
                        <X className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </DropdownMenuItem>
                    ) : null}
                    {canDo(pr, "cancel") ? (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() =>
                            void runAction(
                              () => cancelMutation.mutateAsync({ id: pr.id }),
                              "Purchase Request cancelled",
                            )
                          }
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Cancel</span>
                        </DropdownMenuItem>
                      </>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          },
        }),
      ]),
    [approvalRequired, approveMutation, cancelMutation, navigate, runAction, submitMutation],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Purchase Requests</h1>
          <p className="text-xs text-muted-foreground">
            Create, submit, and approve internal purchase requisitions.
          </p>
        </div>
        {can("pr:create") ? (
          <Button size="sm" onClick={() => navigate(`${ROUTES.PURCHASE_REQUESTS}/new`)}>
            <Plus className="h-4 w-4" />
            New Purchase Request
          </Button>
        ) : null}
      </div>

      <DataTable<PurchaseRequest>
        data={tableQuery.data}
        columns={columns}
        getRowId={(row) => row.id}
        isLoading={tableQuery.isLoading}
        isRefreshing={tableQuery.isFetching}
        error={tableQuery.error}
        onRefresh={() => void tableQuery.refetch()}
        searchPlaceholder="Search PR number or title..."
        onRowClick={(row) => navigate(`${ROUTES.PURCHASE_REQUESTS}/${row.id}`)}
        {...tableQuery.tableProps}
      />

      <ReasonActionModal
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) setRejectTarget(null);
        }}
        title={`Reject ${rejectTarget?.prNumber ?? "Purchase Request"}`}
        reasonLabel="Rejection reason"
        confirmLabel="Reject"
        isSubmitting={rejectMutation.isPending}
        onConfirm={async (reason) => {
          if (!rejectTarget) return;
          await runAction(
            () => rejectMutation.mutateAsync({ id: rejectTarget.id, reason }),
            "Purchase Request rejected",
          );
        }}
      />
    </div>
  );
}
