import { z } from "zod";

export const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(150),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().trim().max(30).optional(),
  website: z.string().trim().max(200).optional(),
  addressLine1: z.string().trim().max(200).optional(),
  addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().max(10).optional(),
  postalCode: z.string().trim().max(20).optional(),
  taxNumber: z.string().trim().max(50).optional(),
  defaultCurrency: z.string().trim().min(3).max(10).optional(),
  timezone: z.string().trim().max(60).default("Asia/Kolkata"),
  fiscalYearStart: z
    .string()
    .trim()
    .regex(/^\d{2}-\d{2}$/, "Use MM-DD format, e.g. 04-01")
    .optional(),
  dateFormat: z.string().trim().max(20).default("DD/MM/YYYY"),
});

export const inviteMemberSchema = z.object({
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  role: z.enum([
    "owner",
    "admin",
    "purchase_manager",
    "purchase_officer",
    "store_keeper",
    "accounts",
    "viewer",
  ]),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export const createCompanyUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: z.enum([
    "owner",
    "admin",
    "purchase_manager",
    "purchase_officer",
    "store_keeper",
    "accounts",
    "viewer",
  ]),
});

export type CompanyFormValues = z.infer<typeof companySchema>;
export type InviteMemberFormValues = z.infer<typeof inviteMemberSchema>;
export type CreateCompanyUserFormValues = z.infer<typeof createCompanyUserSchema>;
