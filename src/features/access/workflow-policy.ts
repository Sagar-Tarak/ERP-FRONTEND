import { z } from "zod";

export const workflowPolicySchema = z
  .object({
    prApprovalRequired: z.boolean(),
    prSanctionRequired: z.boolean(),
    allowDirectPo: z.boolean(),
    poRequiresRfq: z.boolean(),
    poApprovalRequired: z.boolean(),
    grnRequiresMaterialIn: z.boolean(),
    grnRequiresQc: z.boolean(),
    grnRequiresInspection: z.boolean(),
    invoiceMatchMode: z.enum(["none", "two_way_po", "three_way_po_grn"]),
  })
  .strict();
export type WorkflowPolicy = z.infer<typeof workflowPolicySchema>;

export function workflowPolicyIssues(policy: WorkflowPolicy, modules: readonly string[]): string[] {
  const requirements: [boolean, string, string][] = [
    [policy.poRequiresRfq, "procurement.rfq", "PO requires RFQ"],
    [policy.grnRequiresMaterialIn, "procurement.material_in", "GRN requires material in"],
    [policy.grnRequiresQc, "procurement.qc", "GRN requires QC"],
    [policy.grnRequiresInspection, "procurement.inspection", "GRN requires inspection"],
    [policy.prSanctionRequired, "procurement.pr", "PR sanction"],
  ];
  const errors = requirements
    .filter(([required, key]) => required && !modules.includes(key))
    .map(([, , label]) => `${label}: enable the required module.`);
  if (
    !policy.allowDirectPo &&
    !modules.includes("procurement.pr") &&
    !modules.includes("procurement.rfq")
  )
    errors.push("Disabling direct PO requires PR or RFQ.");
  return errors;
}
