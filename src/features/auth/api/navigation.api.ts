import { z } from "zod";
import type { NavigationNode } from "@/config/navigation";
const destinations: Record<string, string> = {
  dashboard: "/",
  "purchase-requests": "/purchase-requests",
  companies: "/companies",
  plans: "/plans",
  "feature-flags": "/feature-flags",
  "audit-logs": "/audit-logs",
  settings: "/settings",
};
export const MASTER_KEYS = [
  "uom",
  "taxes",
  "warehouses",
  "payment-terms",
  "departments",
  "cost-centers",
  "budgets",
  "categories",
  "items",
  "suppliers",
  "account-groups",
  "ledgers",
  "bank-accounts",
  "states",
  "branches",
  "hsn-codes",
  "sac-codes",
  "terms-and-conditions",
  "reasons",
  "brands",
  "tax-sections",
  "tds-payee-categories",
  "tds-natures",
  "currencies",
  "storage-locations",
  "exchange-rates",
  "tds-payee-rates",
] as const;
for (const key of MASTER_KEYS) destinations[`masters-${key}`] = `/masters/${key}`;
const node: z.ZodType<NavigationNode> = z.lazy(() =>
  z
    .object({
      key: z.string(),
      label: z.string().min(1),
      route: z.string().optional(),
      icon: z.string().nullable().optional(),
      section: z.string().optional(),
      children: z.array(node).optional(),
    })
    .superRefine((value, context) => {
      if (
        value.route
          ? destinations[value.key] !== value.route
          : value.key !== "masters" || !value.children?.length
      )
        context.addIssue({ code: "custom", message: "Unsupported navigation destination" });
    }),
);
export const navigationSchema = z.array(node);
