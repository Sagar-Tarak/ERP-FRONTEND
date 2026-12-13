import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Save, Send, X } from "lucide-react";
import { LoadingState, ReasonActionModal, StatusBadge } from "@/components/common";
import { LineItemsEditor, type LineItemColumn } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/constants/routes";
import { useAuth, useNotify, usePermission } from "@/hooks";
import { canDo } from "@/lib/lifecycle";
import { getApiErrorMessage } from "@/services/api";
import {
  fetchCostCenterOptions,
  fetchDepartmentOptions,
  fetchItemOptions,
  fetchUomOptions,
  purchaseRequestsApi,
  useApprovePurchaseRequest,
  usePurchaseRequestQuery,
  useRejectPurchaseRequest,
  useSubmitPurchaseRequest,
} from "./purchase-requests.api";
import type {
  PrPriority,
  PurchaseRequest,
  PurchaseRequestItemPayload,
} from "./purchase-requests.types";

const emptyItem = (): PurchaseRequestItemPayload => ({
  itemId: null,
  description: "",
  quantity: "1",
  uomId: null,
  estimatedUnitPrice: "",
  notes: "",
});

type LookupOption = { label: string; value: string | number };

function toInitialItems(pr?: PurchaseRequest): PurchaseRequestItemPayload[] {
  if (!pr?.purchaseRequestItems?.length) return [emptyItem()];
  return pr.purchaseRequestItems.map((line) => ({
    itemId: line.itemId ?? null,
    description: line.description,
    quantity: String(line.quantity),
    uomId: line.uomId ?? null,
    estimatedUnitPrice:
      line.estimatedUnitPrice !== null && line.estimatedUnitPrice !== undefined
        ? String(line.estimatedUnitPrice)
        : "",
    notes: line.notes ?? "",
  }));
}

export default function PurchaseRequestFormPage() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const detailQuery = usePurchaseRequestQuery(isNew ? undefined : id);

  const deptQuery = useQuery({
    queryKey: ["pr-lookup", "departments"],
    queryFn: () => fetchDepartmentOptions(""),
  });
  const ccQuery = useQuery({
    queryKey: ["pr-lookup", "cost-centers"],
    queryFn: () => fetchCostCenterOptions(""),
  });
  const itemQuery = useQuery({
    queryKey: ["pr-lookup", "items"],
    queryFn: () => fetchItemOptions(""),
  });
  const uomQuery = useQuery({
    queryKey: ["pr-lookup", "uom"],
    queryFn: () => fetchUomOptions(""),
  });

  if (!isNew && detailQuery.isLoading) {
    return <LoadingState label="Loading purchase request..." />;
  }

  return (
    <PurchaseRequestForm
      key={detailQuery.data?.id ?? "new"}
      isNew={isNew}
      prId={id}
      pr={detailQuery.data}
      deptOptions={deptQuery.data ?? []}
      ccOptions={ccQuery.data ?? []}
      itemOptions={itemQuery.data ?? []}
      uomOptions={uomQuery.data ?? []}
    />
  );
}

function PurchaseRequestForm({
  isNew,
  prId,
  pr,
  deptOptions,
  ccOptions,
  itemOptions,
  uomOptions,
}: {
  isNew: boolean;
  prId?: string;
  pr?: PurchaseRequest;
  deptOptions: LookupOption[];
  ccOptions: LookupOption[];
  itemOptions: LookupOption[];
  uomOptions: LookupOption[];
}) {
  const navigate = useNavigate();
  const notify = useNotify();
  const { can } = usePermission();
  const { user } = useAuth();
  const approvalRequired = user?.workflowPolicy?.prApprovalRequired !== false;
  const sanctionRequired = user?.workflowPolicy?.prSanctionRequired === true;

  const [title, setTitle] = useState(pr?.title ?? "");
  const [priority, setPriority] = useState<PrPriority>(pr?.priority ?? "medium");
  const [departmentId, setDepartmentId] = useState(pr?.departmentId ?? "");
  const [costCenterId, setCostCenterId] = useState(pr?.costCenterId ?? "");
  const [requiredDate, setRequiredDate] = useState(
    pr?.requiredDate ? pr.requiredDate.slice(0, 10) : "",
  );
  const [notes, setNotes] = useState(pr?.notes ?? "");
  const [items, setItems] = useState<PurchaseRequestItemPayload[]>(() => toInitialItems(pr));
  const [saving, setSaving] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const createMutation = purchaseRequestsApi.useCreate();
  const updateMutation = purchaseRequestsApi.useUpdate();
  const submitMutation = useSubmitPurchaseRequest();
  const approveMutation = useApprovePurchaseRequest();
  const rejectMutation = useRejectPurchaseRequest();

  const readOnly = isNew ? !can("pr:create") : !canDo(pr, "edit");

  const estimatedTotal = useMemo(
    () =>
      items.reduce(
        (sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.estimatedUnitPrice) || 0),
        0,
      ),
    [items],
  );

  const handleSave = async (submitAfterSave = false) => {
    if (!title.trim()) {
      notify.error("Title is required");
      return;
    }
    if (items.some((line) => !line.description.trim() || !(Number(line.quantity) > 0))) {
      notify.error("Every line needs a description and quantity greater than 0");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        priority,
        departmentId: departmentId || null,
        costCenterId: costCenterId || null,
        requiredDate: requiredDate || null,
        notes: notes.trim() || null,
        items: items.map((line) => ({
          itemId: line.itemId || null,
          description: line.description.trim(),
          quantity: String(line.quantity),
          uomId: line.uomId || null,
          estimatedUnitPrice: line.estimatedUnitPrice ? String(line.estimatedUnitPrice) : null,
          notes: line.notes?.trim() || null,
        })),
      };

      const saved = isNew
        ? await createMutation.mutateAsync(payload)
        : await updateMutation.mutateAsync({ id: prId!, values: payload });

      if (submitAfterSave) {
        await submitMutation.mutateAsync({ id: saved.id });
        notify.success(
          approvalRequired
            ? "Purchase Request saved and submitted"
            : "Purchase Request saved and approved",
        );
      } else {
        notify.success(isNew ? "Purchase Request created" : "Purchase Request updated");
      }
      navigate(ROUTES.PURCHASE_REQUESTS);
    } catch (error) {
      notify.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const lineColumns: LineItemColumn<PurchaseRequestItemPayload>[] = [
    {
      key: "itemId",
      header: "Item",
      width: "210px",
      render: (line, _idx, update) => (
        <Select
          disabled={readOnly}
          value={line.itemId ?? "__none__"}
          onValueChange={(val) => {
            const nextId = val === "__none__" ? null : val;
            const label = itemOptions.find((o) => String(o.value) === nextId)?.label ?? "";
            update({
              itemId: nextId,
              description: line.description || label.split(" — ").slice(1).join(" — ") || label,
            });
          }}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="Optional item" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">Free-text item</SelectItem>
            {itemOptions.map((opt) => (
              <SelectItem key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (line, _idx, update) => (
        <Input
          disabled={readOnly}
          className="h-8 text-xs"
          value={line.description}
          placeholder="Item description"
          onChange={(e) => update({ description: e.target.value })}
        />
      ),
    },
    {
      key: "quantity",
      header: "Qty",
      width: "100px",
      align: "right",
      render: (line, _idx, update) => (
        <Input
          disabled={readOnly}
          type="number"
          min="0.0001"
          step="any"
          className="h-8 text-right text-xs"
          value={line.quantity}
          onChange={(e) => update({ quantity: e.target.value })}
        />
      ),
    },
    {
      key: "uomId",
      header: "UOM",
      width: "140px",
      render: (line, _idx, update) => (
        <Select
          disabled={readOnly}
          value={line.uomId ?? "__none__"}
          onValueChange={(val) => update({ uomId: val === "__none__" ? null : val })}
        >
          <SelectTrigger className="h-8 text-xs">
            <SelectValue placeholder="UOM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__">None</SelectItem>
            {uomOptions.map((opt) => (
              <SelectItem key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "estimatedUnitPrice",
      header: "Est. Price",
      width: "120px",
      align: "right",
      render: (line, _idx, update) => (
        <Input
          disabled={readOnly}
          type="number"
          min="0"
          step="any"
          className="h-8 text-right text-xs"
          value={line.estimatedUnitPrice ?? ""}
          placeholder="0.00"
          onChange={(e) => update({ estimatedUnitPrice: e.target.value })}
        />
      ),
    },
    {
      key: "total",
      header: "Est. Total",
      width: "110px",
      align: "right",
      render: (line) => {
        const total = (Number(line.quantity) || 0) * (Number(line.estimatedUnitPrice) || 0);
        return <span className="text-xs font-medium">{total.toFixed(2)}</span>;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate(ROUTES.PURCHASE_REQUESTS)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {isNew ? "New Purchase Request" : (pr?.prNumber ?? "Purchase Request")}
              </h1>
              {pr ? <StatusBadge status={pr.status} /> : null}
            </div>
            {pr?.rejectionReason ? (
              <p className="text-xs text-rose-600">Rejected: {pr.rejectionReason}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sanctionRequired ? (
            <span className="text-xs text-muted-foreground">
              Submission unavailable: PR sanction is not yet supported.
            </span>
          ) : null}
          {!readOnly ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => void handleSave(false)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Draft
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={saving || sanctionRequired}
                onClick={() => void handleSave(true)}
              >
                <Send className="h-3.5 w-3.5" />
                {approvalRequired ? "Save & Submit" : "Save & Approve"}
              </Button>
            </>
          ) : null}

          {pr && canDo(pr, "approve") ? (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                void approveMutation
                  .mutateAsync({ id: pr.id })
                  .then(() => notify.success("Purchase Request approved"))
                  .catch((err) => notify.error(getApiErrorMessage(err)))
              }
            >
              <Check className="h-3.5 w-3.5" />
              Approve
            </Button>
          ) : null}

          {pr && canDo(pr, "reject") ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setRejectOpen(true)}
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </Button>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Requisition Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="pr-title">Title</Label>
            <Input
              id="pr-title"
              disabled={readOnly}
              value={title}
              placeholder="e.g. Monthly factory consumables"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select
              disabled={readOnly}
              value={priority}
              onValueChange={(val) => setPriority(val as PrPriority)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Department</Label>
            <Select
              disabled={readOnly}
              value={departmentId || "__none__"}
              onValueChange={(val) => setDepartmentId(val === "__none__" ? "" : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {deptOptions.map((opt) => (
                  <SelectItem key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Cost Center</Label>
            <Select
              disabled={readOnly}
              value={costCenterId || "__none__"}
              onValueChange={(val) => setCostCenterId(val === "__none__" ? "" : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select cost center" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {ccOptions.map((opt) => (
                  <SelectItem key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pr-required-date">Required By</Label>
            <Input
              id="pr-required-date"
              type="date"
              disabled={readOnly}
              value={requiredDate}
              onChange={(e) => setRequiredDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
            <Label htmlFor="pr-notes">Notes</Label>
            <Textarea
              id="pr-notes"
              disabled={readOnly}
              rows={2}
              value={notes}
              placeholder="Optional justification or delivery notes"
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <LineItemsEditor
        title="Requested Items"
        items={items}
        columns={lineColumns}
        onChange={setItems}
        createEmptyItem={emptyItem}
        readOnly={readOnly}
        footer={
          <div className="flex justify-end text-sm font-semibold">
            Estimated Total: {estimatedTotal.toFixed(2)}
          </div>
        }
      />

      {pr ? (
        <ReasonActionModal
          open={rejectOpen}
          onOpenChange={setRejectOpen}
          title={`Reject ${pr.prNumber}`}
          reasonLabel="Rejection reason"
          confirmLabel="Reject"
          isSubmitting={rejectMutation.isPending}
          onConfirm={async (reason) => {
            try {
              await rejectMutation.mutateAsync({ id: pr.id, reason });
              notify.success("Purchase Request rejected");
            } catch (error) {
              notify.error(getApiErrorMessage(error));
            }
          }}
        />
      ) : null}
    </div>
  );
}
