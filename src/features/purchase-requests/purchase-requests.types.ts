import type { LifecycleRecord } from "@/lib/lifecycle";

export type PrStatus = "draft" | "submitted" | "approved" | "rejected" | "cancelled" | "converted";
export type PrPriority = "low" | "medium" | "high" | "urgent";

export interface PurchaseRequestItem {
  id?: string;
  itemId?: string | null;
  description: string;
  quantity: string | number;
  uomId?: string | null;
  estimatedUnitPrice?: string | number | null;
  estimatedTotalPrice?: string | number | null;
  requiredDate?: string | null;
  notes?: string | null;
  items?: { id: string; code: string; name: string } | null;
  unitsOfMeasure?: { id: string; name: string; abbreviation: string } | null;
}

export interface PurchaseRequest extends LifecycleRecord {
  id: string;
  prNumber: string;
  title: string;
  departmentId?: string | null;
  costCenterId?: string | null;
  requiredDate?: string | null;
  status: PrStatus;
  priority: PrPriority;
  estimatedAmount?: string | number | null;
  notes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  departments?: { id: string; code: string; name: string } | null;
  costCenters?: { id: string; code: string; name: string } | null;
  usersPurchaseRequestsRequestedByTousers?: { id: string; name: string; email?: string } | null;
  _count?: { purchaseRequestItems: number };
  purchaseRequestItems?: PurchaseRequestItem[];
}

export interface PurchaseRequestItemPayload {
  itemId?: string | null;
  description: string;
  quantity: string;
  uomId?: string | null;
  estimatedUnitPrice?: string | null;
  notes?: string | null;
}

export interface CreatePurchaseRequestPayload {
  title: string;
  departmentId?: string | null;
  costCenterId?: string | null;
  requiredDate?: string | null;
  priority: PrPriority;
  notes?: string | null;
  items: PurchaseRequestItemPayload[];
}
