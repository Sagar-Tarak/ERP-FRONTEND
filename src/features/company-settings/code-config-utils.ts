import type { CodeConfigurationFormValues } from "./company-settings.schema";
import type { CodeDateFormat, CodeResetFrequency } from "./company-settings.types";

export type ModuleCategory = "Procurement" | "Masters" | "Accounting";

export interface ModuleMeta {
  label: string;
  category: ModuleCategory;
}

export const CODE_MODULE_META: Record<string, ModuleMeta> = {
  PR: { label: "Purchase Request", category: "Procurement" },
  RFQ: { label: "Request for Quotation", category: "Procurement" },
  PO: { label: "Purchase Order", category: "Procurement" },
  GRN: { label: "Goods Receipt Note", category: "Procurement" },
  INV: { label: "Purchase Invoice", category: "Procurement" },
  PAY: { label: "Payment", category: "Procurement" },
  RET: { label: "Purchase Return", category: "Procurement" },
  ITEM: { label: "Item Master", category: "Masters" },
  SUPPLIER: { label: "Supplier Master", category: "Masters" },
  WAREHOUSE: { label: "Warehouse", category: "Masters" },
  DEPARTMENT: { label: "Department", category: "Masters" },
  COST_CENTER: { label: "Cost Center", category: "Masters" },
  ACCOUNT_GROUP: { label: "Account Group", category: "Accounting" },
  LEDGER: { label: "Ledger Account", category: "Accounting" },
  BANK_ACCOUNT: { label: "Bank Account", category: "Accounting" },
  JV: { label: "Journal Voucher", category: "Accounting" },
  PV: { label: "Payment Voucher", category: "Accounting" },
  PUV: { label: "Purchase Voucher", category: "Accounting" },
  DN: { label: "Debit Note", category: "Accounting" },
  RV: { label: "Receipt Voucher", category: "Accounting" },
  CV: { label: "Contra Voucher", category: "Accounting" },
};

export const SEPARATOR_OPTIONS = [
  { value: "-", label: "Hyphen (-)" },
  { value: "/", label: "Slash (/)" },
  { value: ".", label: "Dot (.)" },
  { value: "", label: "None" },
] as const;

export const DATE_FORMAT_OPTIONS: { value: CodeDateFormat; label: string; example: string }[] = [
  { value: "YYYY-YY", label: "YYYY-YY", example: "2025-26" },
  { value: "YYYY", label: "YYYY", example: "2025" },
  { value: "YY", label: "YY", example: "25" },
  { value: "YYYYMM", label: "YYYYMM", example: "202511" },
  { value: "YYMM", label: "YYMM", example: "2511" },
  { value: "none", label: "None", example: "No date" },
];

export const RESET_FREQUENCY_OPTIONS: {
  value: CodeResetFrequency;
  label: string;
  hint: string;
}[] = [
  { value: "yearly", label: "Yearly", hint: "Resets every fiscal year" },
  { value: "monthly", label: "Monthly", hint: "Resets every calendar month" },
  { value: "never", label: "Never", hint: "Continuous global sequence" },
];

function formatSampleDateToken(format: CodeDateFormat): string {
  const now = new Date();
  const year = now.getFullYear();
  const yy = String(year).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  switch (format) {
    case "YYYY":
      return String(year);
    case "YY":
      return yy;
    case "YYYY-YY": {
      const fyStart = now.getMonth() >= 3 ? year : year - 1;
      return `${fyStart}-${String(fyStart + 1).slice(-2)}`;
    }
    case "YYYYMM":
      return `${year}${mm}`;
    case "YYMM":
      return `${yy}${mm}`;
    case "none":
    default:
      return "";
  }
}

export interface PreviewToken {
  kind: "prefix" | "date" | "sequence" | "suffix";
  label: string;
  value: string;
}

export function buildCodePreview(draft: CodeConfigurationFormValues): {
  preview: string;
  tokens: PreviewToken[];
} {
  const prefix = draft.prefix.trim();
  const dateToken = formatSampleDateToken(draft.dateFormat);
  const padLen = Math.max(1, Math.min(10, Number(draft.paddingLength) || 5));
  const startNum = Math.max(1, Number(draft.startNumber) || 1);
  const seq = String(startNum).padStart(padLen, "0");
  const suffix = (draft.suffix ?? "").trim();
  const sep = draft.separator ?? "";

  const tokens: PreviewToken[] = [];
  if (prefix) tokens.push({ kind: "prefix", label: "Prefix", value: prefix });
  if (dateToken) tokens.push({ kind: "date", label: "Date", value: dateToken });
  tokens.push({ kind: "sequence", label: "Sequence", value: seq });
  if (suffix) tokens.push({ kind: "suffix", label: "Suffix", value: suffix });

  return {
    preview: tokens.map((t) => t.value).join(sep),
    tokens,
  };
}
