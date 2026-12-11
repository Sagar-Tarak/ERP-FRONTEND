import { z } from "zod";

export const featureSchema = z.object({
  key: z
    .string()
    .trim()
    .min(2, "Key must be at least 2 characters")
    .max(80)
    .toLowerCase()
    .regex(/^[a-z0-9_]+$/, "Lowercase letters, numbers, and underscores only"),
  name: z.string().trim().min(1, "Feature name is required").max(120),
  description: z.string().trim().max(300).optional(),
  category: z.enum(["purchase", "finance", "admin"]).default("purchase"),
  defaultValue: z.boolean().default(false),
});

export type FeatureFormValues = z.infer<typeof featureSchema>;
