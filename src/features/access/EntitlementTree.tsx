import { ChevronRight, GitBranch, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { CompanyAccess } from "./access.api";
import type { WorkflowPolicy } from "./workflow-policy";

type BooleanRule = Exclude<keyof WorkflowPolicy, "invoiceMatchMode">;
const RULES: Record<string, { key: BooleanRule; label: string; description: string }[]> = {
  "procurement.pr": [
    {
      key: "prApprovalRequired",
      label: "Require approval",
      description: "Submitted requests wait for approval.",
    },
    {
      key: "prSanctionRequired",
      label: "Require sanction",
      description: "Not available yet. Enabling this blocks submission.",
    },
  ],
  "procurement.po": [
    {
      key: "allowDirectPo",
      label: "Allow direct purchase orders",
      description: "Create a PO without a request or enquiry.",
    },
    {
      key: "poRequiresRfq",
      label: "Require an enquiry",
      description: "A PO must originate from an RFQ.",
    },
    {
      key: "poApprovalRequired",
      label: "Require approval",
      description: "Purchase orders require approval.",
    },
  ],
  "procurement.grn": [
    {
      key: "grnRequiresMaterialIn",
      label: "Require material in",
      description: "Gate entry is required before receipt.",
    },
    {
      key: "grnRequiresQc",
      label: "Require quality control",
      description: "Quality control is required for receipt.",
    },
    {
      key: "grnRequiresInspection",
      label: "Require inspection",
      description: "Department inspection is required for receipt.",
    },
  ],
};
const MODULE_DESCRIPTION: Record<string, string> = {
  company: "Company profile and member administration",
  masters: "Shared business and accounting data",
  procurement: "Configure the purchasing process from request to receipt",
  finance: "Accounting, purchase invoices and payments",
};
const FLOW_ORDER = [
  "procurement.pr",
  "procurement.rfq",
  "procurement.po",
  "procurement.material_in",
  "procurement.qc",
  "procurement.grn",
  "procurement.inspection",
  "finance.invoices",
  "finance.payments",
];

type Props = {
  catalog: CompanyAccess["catalog"]["modules"];
  modules: string[];
  policy: WorkflowPolicy;
  pending: boolean;
  onToggle: (key: string, checked: boolean) => void;
  onPolicyChange: (policy: WorkflowPolicy) => void;
};

function RuleList({
  moduleKey,
  policy,
  pending,
  onPolicyChange,
}: {
  moduleKey: string;
  policy: WorkflowPolicy;
  pending: boolean;
  onPolicyChange: Props["onPolicyChange"];
}) {
  const rules = RULES[moduleKey] ?? [];
  if (!rules.length && moduleKey !== "finance.invoices") return null;
  return (
    <div className="mt-2 space-y-1 rounded-md border bg-background p-2">
      <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        Process rules
      </p>
      {moduleKey !== "procurement.pr" ? (
        <p className="px-2 pb-1 text-xs text-muted-foreground">
          Saved for this future workflow; enforcement is not available yet.
        </p>
      ) : null}
      {rules.map((rule) => (
        <div
          key={rule.key}
          className="flex items-center justify-between gap-4 rounded px-2 py-2 hover:bg-muted/50"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium">{rule.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{rule.description}</p>
          </div>
          <Switch
            aria-label={rule.label}
            checked={policy[rule.key]}
            disabled={pending}
            onCheckedChange={(checked) => onPolicyChange({ ...policy, [rule.key]: checked })}
          />
        </div>
      ))}
      {moduleKey === "finance.invoices" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-2">
          <div>
            <p className="text-xs font-medium">Invoice matching</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Documents required to match an invoice.
            </p>
          </div>
          <Select
            value={policy.invoiceMatchMode}
            disabled={pending}
            onValueChange={(value: WorkflowPolicy["invoiceMatchMode"]) =>
              onPolicyChange({ ...policy, invoiceMatchMode: value })
            }
          >
            <SelectTrigger aria-label="Invoice matching" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No match</SelectItem>
              <SelectItem value="two_way_po">Two-way PO</SelectItem>
              <SelectItem value="three_way_po_grn">Three-way PO / GRN</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </div>
  );
}

function ModuleBranch({
  module,
  children,
  modules,
  policy,
  pending,
  onToggle,
  onPolicyChange,
}: Props & { module: Props["catalog"][number]; children: Props["catalog"] }) {
  const enabled =
    modules.includes(module.key) || children.some((child) => modules.includes(child.key));
  const [expanded, setExpanded] = useState(module.key === "procurement");
  const activeCount = children.filter((item) => modules.includes(item.key)).length;
  return (
    <details
      className="group overflow-hidden rounded-lg border bg-card"
      open={expanded}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-md",
            enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
          )}
        >
          <GitBranch className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{module.label}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {MODULE_DESCRIPTION[module.key] ?? "Company entitlement"}
          </span>
        </span>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {children.length
            ? `${activeCount} / ${children.length} enabled`
            : enabled
              ? "Enabled"
              : "Disabled"}
        </span>
        <span
          className={cn("size-2 rounded-full", enabled ? "bg-primary" : "bg-muted-foreground/40")}
          aria-hidden="true"
        />
      </summary>
      <div className="border-t bg-muted/15 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-4 px-1 pb-3">
          <div>
            <p className="text-sm font-medium">Enable {module.label}</p>
            <p className="text-xs text-muted-foreground">
              {children.length
                ? "Disabling this module also disables its sub-modules."
                : "Allow this module for the company."}
            </p>
          </div>
          <Switch
            aria-label={`Enable ${module.label}`}
            checked={enabled}
            disabled={pending}
            onCheckedChange={(checked) => onToggle(module.key, checked)}
          />
        </div>
        {children.length ? (
          <div className="space-y-2 border-t pt-3">
            {children.map((child, index) => {
              const childEnabled = modules.includes(child.key);
              return (
                <div key={child.key} className="rounded-md border bg-card p-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                        childEnabled
                          ? "border-primary/25 bg-primary/10 text-primary"
                          : "text-muted-foreground",
                      )}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{child.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {childEnabled ? "Available to this company" : "Not assigned"}
                      </p>
                    </div>
                    <Switch
                      aria-label={`Enable ${child.label}`}
                      checked={childEnabled}
                      disabled={pending}
                      onCheckedChange={(checked) => onToggle(child.key, checked)}
                    />
                  </div>
                  {RULES[child.key] || child.key === "finance.invoices" ? (
                    <details className="group/rules mt-2 pl-10">
                      <summary className="cursor-pointer text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                        Configure process rules
                      </summary>
                      <RuleList
                        moduleKey={child.key}
                        policy={policy}
                        pending={pending}
                        onPolicyChange={onPolicyChange}
                      />
                    </details>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Company admins control permissions inside assigned
            modules.
          </p>
        )}
      </div>
    </details>
  );
}

export function EntitlementTree(props: Props) {
  const parents = props.catalog.filter((item) => !item.key.includes("."));
  return (
    <div className="space-y-2">
      {parents.map((module) => {
        const children = props.catalog
          .filter((item) => item.key.startsWith(`${module.key}.`))
          .sort((a, b) => FLOW_ORDER.indexOf(a.key) - FLOW_ORDER.indexOf(b.key));
        return <ModuleBranch key={module.key} {...props} module={module} children={children} />;
      })}
    </div>
  );
}
