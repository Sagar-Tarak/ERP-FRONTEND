import { z } from "zod";

export const planSchema = z.object({
  name: z.string().trim().min(1, "Plan name is required").max(80),
  description: z.string().trim().max(300).optional(),
  monthlyPrice: z.coerce.number().min(0).default(0),
  yearlyPrice: z.coerce.number().min(0).default(0),
  status: z.enum(["active", "inactive", "deprecated"]).default("active"),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublic: z.boolean().default(true),
});

export const assignSubscriptionSchema = z.object({
  companyId: z.string().min(1, "Company is required"),
  planId: z.string().min(1, "Plan is required"),
  status: z.enum(["trial", "active", "past_due", "cancelled", "expired"]).default("active"),
  periodDays: z.coerce.number().int().min(1).max(3650).default(30),
  reason: z.string().trim().max(300).optional(),
});

export type PlanFormValues = z.infer<typeof planSchema>;
export type AssignSubscriptionFormValues = z.infer<typeof assignSubscriptionSchema>;
