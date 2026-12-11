export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  FORBIDDEN: "/403",

  // Procurement Workflow
  APPROVALS: "/approvals",
  PURCHASE_REQUESTS: "/purchase-requests",
  RFQ: "/rfq",
  VENDOR_QUOTATIONS: "/vendor-quotations",
  PURCHASE_ORDERS: "/purchase-orders",
  GRN: "/grn",
  PURCHASE_INVOICES: "/purchase-invoices",
  PAYMENTS: "/payments",

  // Masters
  MASTERS: {
    SUPPLIERS: "/masters/suppliers",
    ITEMS: "/masters/items",
    CATEGORIES: "/masters/categories",
    UOM: "/masters/uom",
    TAXES: "/masters/taxes",
    WAREHOUSES: "/masters/warehouses",
    PAYMENT_TERMS: "/masters/payment-terms",
    DEPARTMENTS: "/masters/departments",
    COST_CENTERS: "/masters/cost-centers",
    BUDGETS: "/masters/budgets",
    ACCOUNT_GROUPS: "/masters/account-groups",
    LEDGERS: "/masters/ledgers",
    BANK_ACCOUNTS: "/masters/bank-accounts",
  },

  // Admin & Configuration
  COMPANIES: "/companies",
  COMPANY_DETAIL: "/companies/:id",
  PLANS: "/plans",
  FEATURE_FLAGS: "/feature-flags",
  AUDIT_LOGS: "/audit-logs",
  CODE_CONFIGURATIONS: "/code-configurations",
  COMPANY_SETTINGS: "/settings",
  ROLES_PERMISSIONS: "/roles-permissions",
} as const;
